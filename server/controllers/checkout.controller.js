import { createHash, randomBytes } from 'node:crypto'
import mongoose from 'mongoose'
import { Order, Product, StoreSettings } from '../models/index.js'
import { httpError } from '../utils/http-error.js'

const maximumItems = 50
const maximumQuantity = 99

function normalizeItems(value) {
  if (!Array.isArray(value) || value.length < 1 || value.length > maximumItems) {
    throw httpError(400, `Checkout must contain between 1 and ${maximumItems} items.`)
  }

  const seen = new Set()
  return value.map((item) => {
    if (
      !item ||
      typeof item !== 'object' ||
      Array.isArray(item) ||
      Object.keys(item).some(
        (key) => !['productSlug', 'color', 'size', 'quantity'].includes(key),
      )
    ) {
      throw httpError(400, 'Each checkout item must contain only productSlug, color, size, and quantity.')
    }

    const productSlug =
      typeof item.productSlug === 'string' ? item.productSlug.trim().toLowerCase() : ''
    const color = typeof item.color === 'string' ? item.color.trim() : ''
    const size = typeof item.size === 'string' ? item.size.trim() : ''
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(productSlug)) {
      throw httpError(400, 'Checkout contains an invalid product.')
    }
    if (!color || color.length > 60 || !size || size.length > 30) {
      throw httpError(400, 'Checkout contains an invalid product variant.')
    }
    if (
      !Number.isSafeInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > maximumQuantity
    ) {
      throw httpError(400, `Each item quantity must be between 1 and ${maximumQuantity}.`)
    }

    const lineKey = `${productSlug}|${color.toLowerCase()}|${size.toLowerCase()}`
    if (seen.has(lineKey)) throw httpError(400, 'Checkout contains a duplicate item.')
    seen.add(lineKey)

    return { productSlug, color, size, quantity: item.quantity }
  })
}

function money(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

function validateCustomer(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw httpError(400, 'Customer delivery details are required.')
  }
  const allowedFields = ['name', 'phone', 'email', 'city', 'address']
  if (Object.keys(value).some((field) => !allowedFields.includes(field))) {
    throw httpError(400, 'Unsupported customer delivery field.')
  }

  const name = typeof value.name === 'string' ? value.name.trim() : ''
  const phone = typeof value.phone === 'string' ? value.phone.trim() : ''
  const city = typeof value.city === 'string' ? value.city.trim() : ''
  const address = typeof value.address === 'string' ? value.address.trim() : ''
  const email =
    typeof value.email === 'string' && value.email.trim()
      ? value.email.trim().toLowerCase()
      : undefined

  if (!name || name.length > 100) {
    throw httpError(400, 'Full name must be between 1 and 100 characters.')
  }
  if (!/^[+0-9() .-]{7,30}$/.test(phone)) {
    throw httpError(400, 'Enter a valid phone number.')
  }
  if (!city || city.length > 100) {
    throw httpError(400, 'District/city must be between 1 and 100 characters.')
  }
  if (!address || address.length > 300) {
    throw httpError(400, 'Delivery address must be between 1 and 300 characters.')
  }
  if (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    throw httpError(400, 'Enter a valid email address.')
  }
  if (value.email !== undefined && value.email !== null && typeof value.email !== 'string') {
    throw httpError(400, 'Email must be a valid email address.')
  }

  return { name, phone, city, address, email }
}

function validateOrderBody(body, customerId) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw httpError(400, 'Request body must be a JSON object.')
  }
  const allowedFields = ['items', 'customer', 'notes', 'paymentMethod', 'idempotencyKey']
  if (Object.keys(body).some((field) => !allowedFields.includes(field))) {
    throw httpError(400, 'Unsupported checkout field.')
  }
  if (body.paymentMethod !== 'cash_on_delivery') {
    throw httpError(400, 'Only cash on delivery is currently available.')
  }
  if (
    typeof body.idempotencyKey !== 'string' ||
    !/^[A-Za-z0-9_-]{20,128}$/.test(body.idempotencyKey)
  ) {
    throw httpError(400, 'A valid checkout idempotency key is required.')
  }
  const notes = body.notes === undefined ? '' : body.notes
  if (typeof notes !== 'string' || notes.length > 2000) {
    throw httpError(400, 'Order notes must be 2000 characters or fewer.')
  }
  const customer = validateCustomer(body.customer)
  if (customerId && !customer.email) {
    customer.email = undefined
  }
  return {
    items: normalizeItems(body.items),
    customer,
    notes: notes.trim(),
    paymentMethod: 'cash_on_delivery',
    idempotencyKey: body.idempotencyKey,
  }
}

function fingerprint(input, customerId) {
  const payload = JSON.stringify({
    customerId: customerId?.toString() ?? null,
    ...input,
  })
  return createHash('sha256').update(payload).digest('hex')
}

async function priceItems(items, { session, decrementStock = false } = {}) {
  const slugs = [...new Set(items.map((item) => item.productSlug))]
  let productQuery = Product.find({
    slug: { $in: slugs },
    isActive: true,
  })
  if (session) productQuery = productQuery.session(session)
  const products = await productQuery
  const productBySlug = new Map(products.map((product) => [product.slug, product]))
  if (productBySlug.size !== slugs.length) {
    throw httpError(
      409,
      'One or more items in your bag are not in the active store catalog. Remove unavailable items or contact the store.',
    )
  }

  const pricedItems = []
  for (const item of items) {
    const product = productBySlug.get(item.productSlug)
    const variant = product.variants.find(
      (candidate) =>
        candidate.color.name.toLowerCase() === item.color.toLowerCase() &&
        candidate.size.toLowerCase() === item.size.toLowerCase(),
    )
    if (!variant) {
      throw httpError(409, `${product.name} no longer has the selected color and size.`)
    }
    if (variant.stock < item.quantity) {
      throw httpError(
        409,
        `Only ${variant.stock} of ${product.name} (${variant.color.name}, ${variant.size}) remain in stock.`,
      )
    }

    const unitPrice = money(product.discountPrice ?? product.price)
    const lineTotal = money(unitPrice * item.quantity)
    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      throw httpError(409, `${product.name} has an invalid current price.`)
    }
    pricedItems.push({
      product,
      variant,
      quantity: item.quantity,
      unitPrice,
      lineTotal,
      snapshot: {
        product: product._id,
        name: product.name,
        slug: product.slug,
        image: product.images[0],
        sku: variant.sku,
        color: variant.color.name,
        size: variant.size,
        unitPrice,
        quantity: item.quantity,
        lineTotal,
      },
    })
  }

  if (decrementStock) {
    for (const item of pricedItems) {
      const result = await Product.updateOne(
        {
          _id: item.product._id,
          isActive: true,
          variants: {
            $elemMatch: {
              sku: item.variant.sku,
              stock: { $gte: item.quantity },
            },
          },
        },
        { $inc: { 'variants.$.stock': -item.quantity } },
        { session },
      )
      if (result.modifiedCount !== 1) {
        throw httpError(409, `${item.product.name} stock changed. Refresh your bag and try again.`)
      }
    }
  }

  return pricedItems
}

function addDays(date, days) {
  const result = new Date(date)
  result.setUTCDate(result.getUTCDate() + days)
  return result
}

function resolveShippingZone(city, zones) {
  const cityKey = city.trim().toLowerCase().replace(/\s+/g, ' ')
  const activeZones = (zones ?? []).filter((zone) => zone.isActive)
  const matchingZone = activeZones.find((zone) =>
    zone.cities.some(
      (configuredCity) =>
        configuredCity.trim().toLowerCase().replace(/\s+/g, ' ') === cityKey,
    ),
  )
  const zone = matchingZone ?? activeZones.find((candidate) => candidate.isFallback)

  if (!zone || !Number.isFinite(zone.deliveryFee) || zone.deliveryFee < 0) {
    throw httpError(503, 'Delivery rates are not configured for this destination.')
  }
  if (
    !Number.isInteger(zone.estimatedMinDays) ||
    !Number.isInteger(zone.estimatedMaxDays) ||
    zone.estimatedMinDays < 0 ||
    zone.estimatedMaxDays < zone.estimatedMinDays
  ) {
    throw httpError(503, 'Delivery estimates are not configured for this destination.')
  }
  return zone
}

async function calculateTotals(pricedItems, city, session) {
  const subtotal = money(
    pricedItems.reduce((sum, item) => sum + item.lineTotal, 0),
  )
  let settingsQuery = StoreSettings.findOne({ key: 'default' }).select(
    'defaultShippingFee freeShippingThreshold shippingZones',
  )
  if (session) settingsQuery = settingsQuery.session(session)
  const settings = await settingsQuery.lean()
  const zone = resolveShippingZone(city, settings?.shippingZones)
  const freeThreshold = settings?.freeShippingThreshold
  const shippingFee =
    freeThreshold != null && subtotal >= freeThreshold
      ? 0
      : money(zone.deliveryFee)
  const now = new Date()

  return {
    subtotal,
    shippingFee,
    total: money(subtotal + shippingFee),
    shippingZone: { code: zone.code, name: zone.name },
    estimatedDelivery: {
      from: addDays(now, zone.estimatedMinDays),
      to: addDays(now, zone.estimatedMaxDays),
    },
  }
}

function serializeOrder(order) {
  return {
    orderNumber: order.orderNumber,
    trackingNumber: order.trackingNumber,
    customer: order.customer,
    items: order.items,
    subtotal: order.subtotal,
    shippingFee: order.shippingFee,
    total: order.total,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    status: order.status,
    statusHistory: order.statusHistory,
    shippingZone: order.shippingZone,
    estimatedDelivery: order.estimatedDelivery,
    notes: order.notes,
    createdAt: order.createdAt,
  }
}

async function findIdempotentOrder(key, requestFingerprint) {
  const order = await Order.findOne({ idempotencyKey: key }).select(
    '+idempotencyFingerprint',
  )
  if (!order) return null
  if (order.idempotencyFingerprint !== requestFingerprint) {
    throw httpError(409, 'This checkout key was already used for different order details.')
  }
  return order
}

export async function quoteCheckout(request, response) {
  if (
    !request.body ||
    typeof request.body !== 'object' ||
    Array.isArray(request.body) ||
    Object.keys(request.body).some(
      (field) => !['items', 'city'].includes(field),
    )
  ) {
    throw httpError(400, 'Quote request must contain only items and city.')
  }
  const city =
    typeof request.body.city === 'string' ? request.body.city.trim() : ''
  if (!city || city.length > 100) {
    throw httpError(400, 'District/city is required to calculate delivery.')
  }

  const items = normalizeItems(request.body.items)
  const pricedItems = await priceItems(items)
  const totals = await calculateTotals(pricedItems, city)
  response.json({
    success: true,
    data: {
      items: pricedItems.map(({ snapshot }) => snapshot),
      ...totals,
    },
  })
}

export async function createOrder(request, response) {
  const customerId = request.customer?._id
  const input = validateOrderBody(request.body, customerId)
  const requestFingerprint = fingerprint(input, customerId)
  const existingOrder = await findIdempotentOrder(
    input.idempotencyKey,
    requestFingerprint,
  )
  if (existingOrder) {
    response.json({ success: true, data: serializeOrder(existingOrder), repeated: true })
    return
  }

  const dbSession = await mongoose.startSession()
  let createdOrder
  try {
    await dbSession.withTransaction(async () => {
      const concurrentOrder = await Order.findOne({
        idempotencyKey: input.idempotencyKey,
      })
        .select('+idempotencyFingerprint')
        .session(dbSession)
      if (concurrentOrder) {
        if (concurrentOrder.idempotencyFingerprint !== requestFingerprint) {
          throw httpError(409, 'This checkout key was already used for different order details.')
        }
        createdOrder = concurrentOrder
        return
      }

      const pricedItems = await priceItems(input.items, {
        session: dbSession,
        decrementStock: true,
      })
      const totals = await calculateTotals(
        pricedItems,
        input.customer.city,
        dbSession,
      )
      const [order] = await Order.create(
        [
          {
            orderNumber: `ZC-${Date.now()}-${randomBytes(4).toString('hex').toUpperCase()}`,
            trackingNumber: `ZCT-${randomBytes(12).toString('hex').toUpperCase()}`,
            idempotencyKey: input.idempotencyKey,
            idempotencyFingerprint: requestFingerprint,
            user: customerId ?? null,
            customer: {
              name: input.customer.name,
              phone: input.customer.phone,
              email: input.customer.email,
              address: {
                line1: input.customer.address,
                city: input.customer.city,
                country: 'Bangladesh',
              },
            },
            items: pricedItems.map(({ snapshot }) => snapshot),
            ...totals,
            paymentMethod: input.paymentMethod,
            notes: input.notes,
            statusHistory: [
              {
                status: 'pending',
                note: 'Order created',
                actorType: 'system',
              },
            ],
          },
        ],
        { session: dbSession },
      )
      createdOrder = order
    })
  } catch (error) {
    if (error.code === 11000) {
      const duplicateOrder = await findIdempotentOrder(
        input.idempotencyKey,
        requestFingerprint,
      )
      if (duplicateOrder) {
        response.json({
          success: true,
          data: serializeOrder(duplicateOrder),
          repeated: true,
        })
        return
      }
    }
    throw error
  } finally {
    await dbSession.endSession()
  }

  response.status(201).json({
    success: true,
    data: serializeOrder(createdOrder),
    repeated: false,
  })
}
