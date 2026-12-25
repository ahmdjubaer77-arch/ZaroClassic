import mongoose from 'mongoose'
import {
  Banner,
  Category,
  Coupon,
  Order,
  Product,
  Review,
  User,
} from '../models/index.js'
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

function pagination(query) {
  return {
    page: parsePage(query.page, 'page', 1, Number.MAX_SAFE_INTEGER),
    limit: parsePage(query.limit, 'limit', 20, 100),
  }
}

function searchFilter(query, fields) {
  if (query.q === undefined) return {}
  if (typeof query.q !== 'string' || query.q.trim().length > 100) {
    throw httpError(400, 'Search query must be 100 characters or fewer.')
  }
  const term = query.q.trim()
  if (!term) return {}
  const safeTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const expression = new RegExp(safeTerm, 'i')
  return { $or: fields.map((field) => ({ [field]: expression })) }
}

async function sendPage(response, model, filter, selection, sort, page, limit, populate = []) {
  const query = model.find(filter).select(selection).sort(sort)
  for (const item of populate) query.populate(item)
  const [records, total] = await Promise.all([
    query.skip((page - 1) * limit).limit(limit).lean(),
    model.countDocuments(filter),
  ])
  response.json({
    success: true,
    data: records,
    meta: { page, limit, total, pages: Math.ceil(total / limit) },
  })
}

export async function listAdminCategories(request, response) {
  const { page, limit } = pagination(request.query)
  await sendPage(
    response,
    Category,
    searchFilter(request.query, ['name', 'slug']),
    '-__v',
    { sortOrder: 1, name: 1 },
    page,
    limit,
  )
}

export async function listAdminCustomers(request, response) {
  const { page, limit } = pagination(request.query)
  await sendPage(
    response,
    User,
    searchFilter(request.query, ['name', 'email', 'phone']),
    '_id name email phone isActive createdAt',
    { createdAt: -1 },
    page,
    limit,
  )
}

export async function listAdminCoupons(request, response) {
  const { page, limit } = pagination(request.query)
  await sendPage(
    response,
    Coupon,
    searchFilter(request.query, ['code']),
    '-__v',
    { createdAt: -1 },
    page,
    limit,
  )
}

export async function listAdminReviews(request, response) {
  const { page, limit } = pagination(request.query)
  const filter = searchFilter(request.query, ['title', 'body'])
  if (request.query.status !== undefined) {
    if (
      typeof request.query.status !== 'string' ||
      !['pending', 'approved', 'rejected'].includes(request.query.status)
    ) {
      throw httpError(400, 'Invalid review status filter.')
    }
    filter.status = request.query.status
  }
  await sendPage(
    response,
    Review,
    filter,
    '-__v',
    { createdAt: -1 },
    page,
    limit,
    [
      { path: 'product', select: 'name slug' },
      { path: 'user', select: 'name' },
    ],
  )
}

export async function updateAdminReviewStatus(request, response) {
  if (!mongoose.isValidObjectId(request.params.reviewId)) {
    throw httpError(400, 'Invalid review ID.')
  }
  const body = request.body
  if (
    !body ||
    typeof body !== 'object' ||
    Array.isArray(body) ||
    Object.keys(body).length !== 1 ||
    !['pending', 'approved', 'rejected'].includes(body.status)
  ) {
    throw httpError(400, 'Request body must contain a valid review status.')
  }
  const review = await Review.findByIdAndUpdate(
    request.params.reviewId,
    { $set: { status: body.status } },
    { new: true, runValidators: true },
  )
    .select('-__v')
    .populate({ path: 'product', select: 'name slug' })
    .populate({ path: 'user', select: 'name' })
    .lean()
  if (!review) throw httpError(404, 'Review not found.')
  response.json({ success: true, data: review })
}

export async function listAdminBanners(request, response) {
  const { page, limit } = pagination(request.query)
  await sendPage(
    response,
    Banner,
    searchFilter(request.query, ['title', 'subtitle', 'placement']),
    '-__v',
    { sortOrder: 1, createdAt: -1 },
    page,
    limit,
  )
}

function parseAnalyticsDate(value, name) {
  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    Number.isNaN(Date.parse(`${value}T00:00:00.000Z`)) ||
    new Date(`${value}T00:00:00.000Z`).toISOString().slice(0, 10) !== value
  ) {
    throw httpError(400, `Invalid ${name} date. Use YYYY-MM-DD.`)
  }
  return new Date(`${value}T00:00:00.000Z`)
}

export async function getAdminAnalytics(request, response) {
  const from = parseAnalyticsDate(request.query.from, 'from')
  const to = parseAnalyticsDate(request.query.to, 'to')
  if (from > to) throw httpError(400, 'The start date must be on or before the end date.')

  const endExclusive = new Date(to)
  endExclusive.setUTCDate(endExclusive.getUTCDate() + 1)
  const salesMatch = {
    createdAt: { $gte: from, $lt: endExclusive },
    status: { $ne: 'cancelled' },
    paymentStatus: { $nin: ['failed', 'refunded'] },
  }
  const productCollection = Product.collection.name

  const salesLines = [
    { $unwind: '$items' },
    {
      $lookup: {
        from: productCollection,
        localField: 'items.product',
        foreignField: '_id',
        as: 'product',
      },
    },
    { $unwind: { path: '$product', preserveNullAndEmptyArrays: true } },
    {
      $lookup: {
        from: Category.collection.name,
        localField: 'product.category',
        foreignField: '_id',
        as: 'category',
      },
    },
    { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
  ]

  const [sales, inventory, productCount, customerCount] = await Promise.all([
    Order.aggregate([
      { $match: salesMatch },
      {
        $facet: {
          summary: [
            {
              $group: {
                _id: null,
                revenue: { $sum: '$total' },
                orders: { $sum: 1 },
                averageOrderValue: { $avg: '$total' },
              },
            },
            { $project: { _id: 0, revenue: 1, orders: 1, averageOrderValue: 1 } },
          ],
          monthlySales: [
            {
              $group: {
                _id: {
                  $dateToString: {
                    format: '%Y-%m',
                    date: '$createdAt',
                    timezone: 'UTC',
                  },
                },
                revenue: { $sum: '$total' },
                orders: { $sum: 1 },
              },
            },
            { $project: { _id: 0, month: '$_id', revenue: 1, orders: 1 } },
            { $sort: { month: 1 } },
          ],
          bestSellingProducts: [
            ...salesLines,
            {
              $group: {
                _id: {
                  productId: '$items.product',
                  name: '$items.name',
                },
                unitsSold: { $sum: '$items.quantity' },
                revenue: { $sum: '$items.lineTotal' },
                orderIds: { $addToSet: '$_id' },
                category: {
                  $first: { $ifNull: ['$category.name', 'Uncategorized'] },
                },
              },
            },
            {
              $project: {
                _id: 0,
                productId: '$_id.productId',
                name: '$_id.name',
                category: 1,
                unitsSold: 1,
                revenue: 1,
                orderCount: { $size: '$orderIds' },
              },
            },
            { $sort: { unitsSold: -1, revenue: -1, name: 1 } },
          ],
          categoryPerformance: [
            ...salesLines,
            {
              $group: {
                _id: { $ifNull: ['$category.name', 'Uncategorized'] },
                unitsSold: { $sum: '$items.quantity' },
                revenue: { $sum: '$items.lineTotal' },
                orderIds: { $addToSet: '$_id' },
              },
            },
            {
              $project: {
                _id: 0,
                category: '$_id',
                unitsSold: 1,
                revenue: 1,
                orderCount: { $size: '$orderIds' },
              },
            },
            { $sort: { revenue: -1, category: 1 } },
          ],
        },
      },
    ]),
    Product.aggregate([
      { $unwind: '$variants' },
      { $match: { 'variants.stock': { $lte: 5 } } },
      {
        $group: {
          _id: '$_id',
          name: { $first: '$name' },
          isActive: { $first: '$isActive' },
          variants: {
            $push: {
              sku: '$variants.sku',
              size: '$variants.size',
              color: '$variants.color.name',
              stock: '$variants.stock',
            },
          },
        },
      },
      { $sort: { name: 1 } },
      {
        $project: {
          _id: 0,
          productId: '$_id',
          name: 1,
          isActive: 1,
          variants: 1,
        },
      },
    ]),
    Product.countDocuments(),
    User.countDocuments(),
  ])

  const report = sales[0] ?? {}
  response.json({
    success: true,
    data: {
      summary: {
        ...(report.summary?.[0] ?? {
          revenue: 0,
          orders: 0,
          averageOrderValue: 0,
        }),
        customers: customerCount,
        products: productCount,
      },
      monthlySales: report.monthlySales ?? [],
      bestSellingProducts: report.bestSellingProducts ?? [],
      categoryPerformance: report.categoryPerformance ?? [],
      lowStockProducts: inventory,
      lowStockThreshold: 5,
    },
  })
}
