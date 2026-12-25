import mongoose from 'mongoose'
import { InventoryAdjustment, Product } from '../models/index.js'
import { httpError } from '../utils/http-error.js'

function parsePage(value, name, fallback, maximum) {
  if (value === undefined) return fallback
  if (typeof value !== 'string' || !/^\d+$/.test(value)) {
    throw httpError(400, `Invalid ${name} query parameter.`)
  }
  const parsed = Number(value)
  if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > maximum) {
    throw httpError(400, `Invalid ${name} query parameter.`)
  }
  return parsed
}

function validateProductId(value) {
  if (!mongoose.isValidObjectId(value)) throw httpError(400, 'Invalid product ID.')
}

export async function listInventoryAdjustments(request, response) {
  const productId = request.query.productId
  const sku = request.query.sku
  if (
    typeof productId !== 'string' ||
    !mongoose.isValidObjectId(productId) ||
    typeof sku !== 'string' ||
    !sku.trim() ||
    sku.trim().length > 80
  ) {
    throw httpError(400, 'A valid product ID and variant SKU are required.')
  }
  const page = parsePage(request.query.page, 'page', 1, Number.MAX_SAFE_INTEGER)
  const limit = parsePage(request.query.limit, 'limit', 20, 100)
  const filter = { product: productId, sku: sku.trim().toUpperCase() }
  const [adjustments, total] = await Promise.all([
    InventoryAdjustment.find(filter)
      .select('-__v')
      .populate({ path: 'actor', select: 'name role' })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    InventoryAdjustment.countDocuments(filter),
  ])
  response.json({
    success: true,
    data: adjustments,
    meta: { page, limit, total, pages: Math.ceil(total / limit) },
  })
}

export async function adjustInventory(request, response) {
  validateProductId(request.params.productId)
  const sku = typeof request.params.sku === 'string'
    ? request.params.sku.trim().toUpperCase()
    : ''
  const body = request.body
  if (
    !sku ||
    sku.length > 80 ||
    !body ||
    typeof body !== 'object' ||
    Array.isArray(body) ||
    Object.keys(body).some((field) => !['change', 'reason'].includes(field)) ||
    !Number.isSafeInteger(body.change) ||
    body.change === 0 ||
    Math.abs(body.change) > 10000 ||
    typeof body.reason !== 'string' ||
    !body.reason.trim() ||
    body.reason.trim().length > 200
  ) {
    throw httpError(
      400,
      'Provide a non-zero whole-number stock change (up to 10000 units) and a reason of at most 200 characters.',
    )
  }

  const session = await mongoose.startSession()
  let result
  try {
    await session.withTransaction(async () => {
      const product = await Product.findById(request.params.productId).session(session)
      if (!product) throw httpError(404, 'Product not found.')
      const variant = product.variants.find((candidate) => candidate.sku === sku)
      if (!variant) throw httpError(404, 'Product variant not found.')
      const previousStock = variant.stock
      const newStock = previousStock + body.change
      if (newStock < 0) {
        throw httpError(409, 'Stock cannot be adjusted below zero.')
      }

      const update = await Product.updateOne(
        {
          _id: product._id,
          variants: {
            $elemMatch: { sku, stock: previousStock },
          },
        },
        { $inc: { 'variants.$.stock': body.change } },
        { session },
      )
      if (update.modifiedCount !== 1) {
        throw httpError(409, 'Stock changed during this adjustment. Refresh and try again.')
      }

      const [adjustment] = await InventoryAdjustment.create(
        [
          {
            product: product._id,
            sku,
            delta: body.change,
            previousStock,
            newStock,
            reason: body.reason.trim(),
            actor: request.admin._id,
          },
        ],
        { session },
      )
      result = {
        adjustment: adjustment.toObject({ versionKey: false }),
        productId: product.id,
        sku,
        previousStock,
        newStock,
      }
    })
  } finally {
    await session.endSession()
  }

  response.json({ success: true, data: result })
}
