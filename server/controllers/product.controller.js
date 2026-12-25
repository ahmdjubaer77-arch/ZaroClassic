import mongoose from 'mongoose'
import { env } from '../config/env.js'
import { Category, Product } from '../models/index.js'
import { httpError } from '../utils/http-error.js'

const editableFields = [
  'name',
  'slug',
  'description',
  'category',
  'price',
  'discountPrice',
  'images',
  'imageAssets',
  'variants',
  'isFeatured',
]
const requiredCreateFields = [
  'name',
  'slug',
  'description',
  'category',
  'price',
  'images',
  'variants',
]
const allowedSorts = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  price_asc: { price: 1, _id: 1 },
  price_desc: { price: -1, _id: 1 },
  name_asc: { name: 1, _id: 1 },
}

function queryString(value, name, { maxLength = 100 } = {}) {
  if (value === undefined) return undefined
  if (typeof value !== 'string' || value.length > maxLength) {
    throw httpError(400, `Invalid ${name} query parameter.`)
  }
  return value.trim()
}

function parsePageNumber(value, name, defaultValue, maximum = Number.MAX_SAFE_INTEGER) {
  if (value === undefined) return defaultValue
  if (typeof value !== 'string' || !/^\d+$/.test(value)) {
    throw httpError(400, `Invalid ${name} query parameter.`)
  }

  const parsed = Number(value)
  if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > maximum) {
    throw httpError(400, `Invalid ${name} query parameter.`)
  }
  return parsed
}

function parsePrice(value, name) {
  if (value === undefined) return undefined
  if (typeof value !== 'string' || value.trim() === '') {
    throw httpError(400, `Invalid ${name} query parameter.`)
  }

  const parsed = Number(value)
  if (!Number.isFinite(parsed) || parsed < 0) {
    throw httpError(400, `Invalid ${name} query parameter.`)
  }
  return parsed
}

function parseBoolean(value, name) {
  if (value === undefined) return undefined
  if (value === 'true') return true
  if (value === 'false') return false
  throw httpError(400, `Invalid ${name} query parameter.`)
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function validateProductBody(body, { creating = false } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw httpError(400, 'Request body must be a JSON object.')
  }

  const unknownFields = Object.keys(body).filter(
    (field) => !editableFields.includes(field),
  )
  if (unknownFields.length) {
    throw httpError(400, `Unsupported product field: ${unknownFields[0]}.`)
  }

  if (creating) {
    const missingField = requiredCreateFields.find(
      (field) => !Object.hasOwn(body, field),
    )
    if (missingField) {
      throw httpError(400, `Missing required product field: ${missingField}.`)
    }
  } else if (Object.keys(body).length === 0) {
    throw httpError(400, 'At least one editable product field is required.')
  }

  if (Object.hasOwn(body, 'category')) {
    if (!mongoose.isValidObjectId(body.category)) {
      throw httpError(400, 'Product category must be a valid category ID.')
    }
  }

  if (Object.hasOwn(body, 'slug')) {
    if (
      typeof body.slug !== 'string' ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(body.slug.trim())
    ) {
      throw httpError(400, 'Product slug must contain only letters, numbers, and hyphens.')
    }
  }

  if (Object.hasOwn(body, 'imageAssets')) {
    if (!Array.isArray(body.imageAssets)) {
      throw httpError(400, 'imageAssets must be an array.')
    }

    const imageUrls = body.images
    for (const asset of body.imageAssets) {
      if (
        !asset ||
        typeof asset !== 'object' ||
        Array.isArray(asset) ||
        Object.keys(asset).some((key) => !['url', 'publicId'].includes(key)) ||
        typeof asset.url !== 'string' ||
        typeof asset.publicId !== 'string' ||
        !/^zaroclassic\/products\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*$/.test(
          asset.publicId,
        ) ||
        asset.publicId.length > 255
      ) {
        throw httpError(400, 'Each image asset must contain a valid url and product image publicId.')
      }

      let parsedUrl
      try {
        parsedUrl = new URL(asset.url)
      } catch {
        throw httpError(400, 'Each image asset must contain a valid Cloudinary URL.')
      }
      if (
        parsedUrl.protocol !== 'https:' ||
        parsedUrl.hostname !== 'res.cloudinary.com' ||
        !env.cloudinary.cloudName ||
        !parsedUrl.pathname.includes(
          `/${env.cloudinary.cloudName}/image/upload/`,
        ) ||
        !parsedUrl.pathname.includes(`/${asset.publicId}.`)
      ) {
        throw httpError(400, 'Image asset URL and Cloudinary publicId do not match.')
      }

      if (imageUrls && !imageUrls.includes(asset.url)) {
        throw httpError(400, 'Each image asset URL must also be included in images.')
      }
    }
  }

  return body
}

async function ensureActiveCategory(categoryId) {
  const category = await Category.findOne({
    _id: categoryId,
    isActive: true,
  }).select('_id')

  if (!category) {
    throw httpError(400, 'Product category does not exist or is inactive.')
  }
}

function sendProductList(response, products, total, page, limit) {
  response.json({
    success: true,
    data: products,
    meta: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  })
}

export async function listProducts(request, response) {
  const page = parsePageNumber(request.query.page, 'page', 1)
  const limit = parsePageNumber(request.query.limit, 'limit', 12, 100)
  const search = queryString(request.query.q, 'q', { maxLength: 120 })
  const categoryFilter = queryString(request.query.category, 'category', {
    maxLength: 120,
  })
  const color = queryString(request.query.color, 'color', { maxLength: 60 })
  const size = queryString(request.query.size, 'size', { maxLength: 30 })
  const minPrice = parsePrice(request.query.minPrice, 'minPrice')
  const maxPrice = parsePrice(request.query.maxPrice, 'maxPrice')
  const featured = parseBoolean(request.query.featured, 'featured')
  const inStock = parseBoolean(request.query.inStock, 'inStock')
  const sortName = queryString(request.query.sort, 'sort', { maxLength: 20 }) ?? 'newest'
  const sort = allowedSorts[sortName]

  if (!sort) throw httpError(400, 'Unsupported product sort option.')
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    throw httpError(400, 'minPrice cannot be greater than maxPrice.')
  }

  const filter = { isActive: true }
  if (search) {
    const expression = new RegExp(escapeRegex(search), 'i')
    filter.$or = [
      { name: expression },
      { slug: expression },
      { description: expression },
    ]
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {}
    if (minPrice !== undefined) filter.price.$gte = minPrice
    if (maxPrice !== undefined) filter.price.$lte = maxPrice
  }
  if (featured !== undefined) filter.isFeatured = featured

  if (categoryFilter) {
    let category
    if (mongoose.isValidObjectId(categoryFilter)) {
      category = await Category.findOne({
        _id: categoryFilter,
        isActive: true,
      }).select('_id')
    } else if (/^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(categoryFilter)) {
      category = await Category.findOne({
        slug: categoryFilter.toLowerCase(),
        isActive: true,
      }).select('_id')
    } else {
      throw httpError(400, 'Category must be a valid category ID or slug.')
    }

    if (!category) {
      sendProductList(response, [], 0, page, limit)
      return
    }
    filter.category = category._id
  }

  const variantFilter = {}
  if (color) variantFilter['color.name'] = new RegExp(`^${escapeRegex(color)}$`, 'i')
  if (size) variantFilter.size = new RegExp(`^${escapeRegex(size)}$`, 'i')
  if (inStock === true) variantFilter.stock = { $gt: 0 }
  if (inStock === false) {
    const stockFilter = { variants: { $not: { $elemMatch: { stock: { $gt: 0 } } } } }
    const matchingVariantFilter = Object.keys(variantFilter).length
      ? { variants: { $elemMatch: variantFilter } }
      : null
    filter.$and = matchingVariantFilter
      ? [matchingVariantFilter, stockFilter]
      : [stockFilter]
  } else if (Object.keys(variantFilter).length) {
    filter.variants = { $elemMatch: variantFilter }
  }

  const [products, total] = await Promise.all([
    Product.find(filter)
      .select('-__v -imageAssets')
      .populate({ path: 'category', select: 'name slug image' })
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
  ])

  sendProductList(response, products, total, page, limit)
}

export async function listAdminProducts(request, response) {
  const page = parsePageNumber(request.query.page, 'page', 1)
  const limit = parsePageNumber(request.query.limit, 'limit', 20, 100)
  const search = queryString(request.query.q, 'q', { maxLength: 120 })
  const status = queryString(request.query.status, 'status', { maxLength: 10 }) ?? 'all'
  if (!['all', 'active', 'inactive'].includes(status)) {
    throw httpError(400, 'Invalid product status filter.')
  }

  const filter = {}
  if (status !== 'all') filter.isActive = status === 'active'
  if (search) {
    const expression = new RegExp(escapeRegex(search), 'i')
    filter.$or = [{ name: expression }, { slug: expression }]
  }

  const [products, total] = await Promise.all([
    Product.find(filter)
      .select('-__v')
      .populate({ path: 'category', select: 'name slug' })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
  ])
  sendProductList(response, products, total, page, limit)
}

export async function getProductBySlug(request, response) {
  const slug = request.params.slug.trim().toLowerCase()
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw httpError(400, 'Invalid product slug.')
  }

  const product = await Product.findOne({ slug, isActive: true })
    .select('-__v -imageAssets')
    .populate({
      path: 'category',
      select: 'name slug image',
      match: { isActive: true },
    })
    .lean()

  if (!product || !product.category) throw httpError(404, 'Product not found.')
  response.json({ success: true, data: product })
}

export async function createProduct(request, response) {
  const body = validateProductBody(request.body, { creating: true })
  if (await Product.exists({ slug: body.slug.trim().toLowerCase() })) {
    throw httpError(409, 'A product with this slug already exists.')
  }
  await ensureActiveCategory(body.category)

  const product = new Product(body)
  await product.save()
  response.status(201).json({
    success: true,
    data: product.toObject({ versionKey: false }),
  })
}

export async function updateProduct(request, response) {
  const body = validateProductBody(request.body)
  if (!mongoose.isValidObjectId(request.params.id)) {
    throw httpError(400, 'Invalid product ID.')
  }

  const product = await Product.findById(request.params.id)
  if (!product) throw httpError(404, 'Product not found.')

  if (
    body.imageAssets &&
    !body.images &&
    body.imageAssets.some((asset) => !product.images.includes(asset.url))
  ) {
    throw httpError(400, 'Each image asset URL must also be included in the product images.')
  }
  if (Object.hasOwn(body, 'imageAssets')) {
    const finalImages = body.images ?? product.images
    const retainedAssets = product.imageAssets.filter((asset) =>
      finalImages.includes(asset.url),
    )
    if (
      retainedAssets.some(
        (asset) =>
          !body.imageAssets.some((nextAsset) => nextAsset.publicId === asset.publicId),
      )
    ) {
      throw httpError(400, 'Existing image assets must remain linked while their URLs are retained.')
    }
  }

  if (body.slug && body.slug.trim().toLowerCase() !== product.slug) {
    if (await Product.exists({ slug: body.slug.trim().toLowerCase(), _id: { $ne: product._id } })) {
      throw httpError(409, 'A product with this slug already exists.')
    }
  }
  if (Object.hasOwn(body, 'category')) await ensureActiveCategory(body.category)

  product.set(body)
  if (Object.hasOwn(body, 'images') && !Object.hasOwn(body, 'imageAssets')) {
    product.imageAssets = product.imageAssets.filter((asset) =>
      product.images.includes(asset.url),
    )
  }
  await product.save()
  response.json({
    success: true,
    data: product.toObject({ versionKey: false }),
  })
}

export async function deleteProduct(request, response) {
  if (!mongoose.isValidObjectId(request.params.id)) {
    throw httpError(400, 'Invalid product ID.')
  }

  const product = await Product.findByIdAndUpdate(
    request.params.id,
    { $set: { isActive: false } },
    { new: true, runValidators: true },
  ).select('-__v')

  if (!product) throw httpError(404, 'Product not found.')
  response.json({ success: true, data: product })
}

export async function updateProductStatus(request, response) {
  if (!mongoose.isValidObjectId(request.params.id)) {
    throw httpError(400, 'Invalid product ID.')
  }
  if (
    !request.body ||
    Array.isArray(request.body) ||
    typeof request.body !== 'object' ||
    Object.keys(request.body).length !== 1 ||
    typeof request.body.isActive !== 'boolean'
  ) {
    throw httpError(400, 'Request body must contain only a boolean isActive field.')
  }

  const product = await Product.findByIdAndUpdate(
    request.params.id,
    { $set: { isActive: request.body.isActive } },
    { new: true, runValidators: true },
  ).select('-__v')

  if (!product) throw httpError(404, 'Product not found.')
  response.json({ success: true, data: product })
}
