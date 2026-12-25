import mongoose from 'mongoose'
import { Order, Product } from '../models/index.js'
import { httpError } from '../utils/http-error.js'

const orderStatuses = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'out_for_delivery',
  'delivered',
  'cancelled',
]
const statusTransitions = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['processing', 'cancelled'],
  processing: ['shipped'],
  shipped: ['out_for_delivery', 'delivered'],
  out_for_delivery: ['delivered'],
  delivered: [],
  cancelled: [],
}

function parsePagination(query) {
  const parse = (value, name, fallback, max) => {
    if (value === undefined) return fallback
    if (typeof value !== 'string' || !/^\d+$/.test(value)) {
      throw httpError(400, `Invalid ${name} query parameter.`)
    }
    const parsed = Number(value)
    if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > max) {
      throw httpError(400, `Invalid ${name} query parameter.`)
    }
    return parsed
  }
  return {
    page: parse(query.page, 'page', 1, Number.MAX_SAFE_INTEGER),
    limit: parse(query.limit, 'limit', 20, 100),
  }
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function validateOrderId(orderId) {
  if (!mongoose.isValidObjectId(orderId)) {
    throw httpError(400, 'Invalid order ID.')
  }
}

async function restoreReservedStock(order, session) {
  const stockByProductAndSku = new Map()
  for (const item of order.items) {
    if (!item.product) {
      throw httpError(409, 'Inventory reference is missing; this order cannot be cancelled safely.')
    }
    const key = `${item.product.toString()}:${item.sku}`
    stockByProductAndSku.set(
      key,
      (stockByProductAndSku.get(key) ?? 0) + item.quantity,
    )
  }

  for (const [key, quantity] of stockByProductAndSku) {
    const separatorIndex = key.indexOf(':')
    const productId = key.slice(0, separatorIndex)
    const sku = key.slice(separatorIndex + 1)
    const result = await Product.updateOne(
      {
        _id: productId,
        variants: { $elemMatch: { sku } },
      },
      { $inc: { 'variants.$.stock': quantity } },
      { session },
    )
    if (result.modifiedCount !== 1) {
      throw httpError(409, `Inventory variant ${sku} is missing; order status was not changed.`)
    }
  }
}

function orderQueryForStatusTransition(order, nextStatus) {
  if (!statusTransitions[order.status]?.includes(nextStatus)) {
    throw httpError(
      409,
      `Order cannot transition from ${order.status} to ${nextStatus}.`,
    )
  }
}

export async function listCustomerOrders(request, response) {
  const { page, limit } = parsePagination(request.query)
  const filter = { user: request.customer._id }
  const [orders, total] = await Promise.all([
    Order.find(filter)
      .select('-__v')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Order.countDocuments(filter),
  ])
  response.json({
    success: true,
    data: orders,
    meta: { page, limit, total, pages: Math.ceil(total / limit) },
  })
}

export async function getCustomerOrder(request, response) {
  const orderNumber = request.params.orderNumber.trim().toUpperCase()
  if (!/^[A-Z0-9-]{8,50}$/.test(orderNumber)) {
    throw httpError(400, 'Invalid order number.')
  }
  const order = await Order.findOne({
    orderNumber,
    user: request.customer._id,
  })
    .select('-__v')
    .lean()
  if (!order) throw httpError(404, 'Order not found.')
  response.json({ success: true, data: order })
}

export async function cancelCustomerOrder(request, response) {
  const orderNumber = request.params.orderNumber.trim().toUpperCase()
  if (!/^[A-Z0-9-]{8,50}$/.test(orderNumber)) {
    throw httpError(400, 'Invalid order number.')
  }

  const session = await mongoose.startSession()
  let cancelledOrder
  try {
    await session.withTransaction(async () => {
      const order = await Order.findOne({
        orderNumber,
        user: request.customer._id,
      }).session(session)
      if (!order) throw httpError(404, 'Order not found.')
      orderQueryForStatusTransition(order, 'cancelled')
      await restoreReservedStock(order, session)
      order.status = 'cancelled'
      order.statusHistory.push({
        status: 'cancelled',
        note: 'Cancelled by customer',
        actorType: 'customer',
        actor: request.customer._id,
      })
      await order.save({ session })
      cancelledOrder = order
    })
  } finally {
    await session.endSession()
  }

  response.json({ success: true, data: cancelledOrder })
}

export async function listAdminOrders(request, response) {
  const { page, limit } = parsePagination(request.query)
  const filter = {}
  const { status, q } = request.query

  if (status !== undefined) {
    if (typeof status !== 'string' || !orderStatuses.includes(status)) {
      throw httpError(400, 'Invalid order status filter.')
    }
    filter.status = status
  }
  if (q !== undefined) {
    if (typeof q !== 'string' || q.trim().length > 100) {
      throw httpError(400, 'Search query must be 100 characters or fewer.')
    }
    const search = new RegExp(escapeRegex(q.trim()), 'i')
    filter.$or = [
      { orderNumber: search },
      { trackingNumber: search },
      { 'customer.name': search },
      { 'customer.email': search },
      { 'customer.phone': search },
    ]
  }

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .select('-__v')
      .populate({ path: 'user', select: 'name email phone' })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Order.countDocuments(filter),
  ])
  response.json({
    success: true,
    data: orders,
    meta: { page, limit, total, pages: Math.ceil(total / limit) },
  })
}

export async function getAdminOrder(request, response) {
  validateOrderId(request.params.orderId)
  const order = await Order.findById(request.params.orderId)
    .select('-__v')
    .populate({ path: 'user', select: 'name email phone' })
    .lean()
  if (!order) throw httpError(404, 'Order not found.')
  response.json({ success: true, data: order })
}

export async function updateAdminOrderStatus(request, response) {
  validateOrderId(request.params.orderId)
  const body = request.body
  if (
    !body ||
    typeof body !== 'object' ||
    Array.isArray(body) ||
    Object.keys(body).some((field) => !['status', 'note'].includes(field)) ||
    !orderStatuses.includes(body.status) ||
    (body.note !== undefined &&
      (typeof body.note !== 'string' || body.note.trim().length > 300))
  ) {
    throw httpError(400, 'Request body must contain a valid status and an optional note of at most 300 characters.')
  }

  const session = await mongoose.startSession()
  let updatedOrder
  try {
    await session.withTransaction(async () => {
      const order = await Order.findById(request.params.orderId).session(session)
      if (!order) throw httpError(404, 'Order not found.')
      orderQueryForStatusTransition(order, body.status)
      if (body.status === 'cancelled') {
        await restoreReservedStock(order, session)
      }
      order.status = body.status
      order.statusHistory.push({
        status: body.status,
        note: body.note?.trim() || `Status updated to ${body.status}`,
        actorType: 'admin',
        actor: request.admin._id,
      })
      await order.save({ session })
      updatedOrder = order
    })
  } finally {
    await session.endSession()
  }

  response.json({ success: true, data: updatedOrder })
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => {
    const entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }
    return entities[character]
  })
}

function formatCurrency(value) {
  return `BDT ${Number(value).toLocaleString('en-BD', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

export async function generateAdminInvoice(request, response) {
  validateOrderId(request.params.orderId)
  const order = await Order.findById(request.params.orderId).select('-__v').lean()
  if (!order) throw httpError(404, 'Order not found.')

  const address = [
    order.customer.address.line1,
    order.customer.address.line2,
    order.customer.address.city,
    order.customer.address.region,
    order.customer.address.postalCode,
    order.customer.address.country,
  ]
    .filter(Boolean)
    .map(escapeHtml)
    .join(', ')
  const rows = order.items
    .map(
      (item) => `<tr>
        <td>${escapeHtml(item.name)}<br><small>${escapeHtml(item.color)} / ${escapeHtml(item.size)} · ${escapeHtml(item.sku)}</small></td>
        <td>${item.quantity}</td>
        <td>${formatCurrency(item.unitPrice)}</td>
        <td>${formatCurrency(item.lineTotal)}</td>
      </tr>`,
    )
    .join('')
  const invoiceHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Invoice ${escapeHtml(order.orderNumber)}</title>
  <style>
    body{font:14px/1.5 Arial,sans-serif;color:#191918;margin:40px auto;max-width:820px;padding:0 24px}
    header,.totals div{display:flex;justify-content:space-between;gap:24px}
    h1{font-size:30px;margin:0}h2{font-size:16px;margin:28px 0 8px}
    table{border-collapse:collapse;width:100%;margin-top:24px}
    th,td{border-bottom:1px solid #ddd;padding:12px 8px;text-align:left;vertical-align:top}
    th{font-size:11px;text-transform:uppercase;letter-spacing:.08em}
    .totals{margin:20px 0 0 auto;max-width:300px}.totals div{padding:7px 0}
    .grand{border-top:1px solid #222;font-weight:bold;font-size:17px}
    small,.muted{color:#686863}
    @media print{body{margin:0 auto;padding:0 12px}button{display:none}}
  </style>
</head>
<body>
  <header><div><h1>ZaroClassic</h1><div class="muted">Order invoice</div></div><div><strong>${escapeHtml(order.orderNumber)}</strong><br>Tracking: ${escapeHtml(order.trackingNumber)}<br>${escapeHtml(new Date(order.createdAt).toLocaleDateString('en-GB'))}<br>Status: ${escapeHtml(order.status)}</div></header>
  <h2>Customer</h2>
  <div>${escapeHtml(order.customer.name)}<br>${escapeHtml(order.customer.phone)}${order.customer.email ? `<br>${escapeHtml(order.customer.email)}` : ''}<br>${address}</div>
  <p>Delivery zone: ${escapeHtml(order.shippingZone.name)} · Estimated ${escapeHtml(new Date(order.estimatedDelivery.from).toLocaleDateString('en-GB'))}–${escapeHtml(new Date(order.estimatedDelivery.to).toLocaleDateString('en-GB'))}</p>
  <table><thead><tr><th>Item</th><th>Qty</th><th>Unit price</th><th>Amount</th></tr></thead><tbody>${rows}</tbody></table>
  <div class="totals"><div><span>Subtotal</span><span>${formatCurrency(order.subtotal)}</span></div><div><span>Shipping</span><span>${formatCurrency(order.shippingFee)}</span></div><div class="grand"><span>Total · ${escapeHtml(order.paymentMethod)}</span><span>${formatCurrency(order.total)}</span></div></div>
  <p class="muted">Payment status: ${escapeHtml(order.paymentStatus)}</p>
  <button onclick="window.print()">Print / Save as PDF</button>
</body>
</html>`

  response
    .status(200)
    .type('html')
    .set('Content-Disposition', `inline; filename="invoice-${order.orderNumber}.html"`)
    .set('Cache-Control', 'private, no-store')
    .send(invoiceHtml)
}

function normalizedPhone(phone) {
  return phone.replace(/\D/g, '')
}

export async function trackOrder(request, response) {
  const body = request.body
  if (
    !body ||
    typeof body !== 'object' ||
    Array.isArray(body) ||
    Object.keys(body).length !== 2 ||
    typeof body.trackingNumber !== 'string' ||
    typeof body.phone !== 'string'
  ) {
    throw httpError(400, 'Tracking number and checkout phone number are required.')
  }

  const trackingNumber = body.trackingNumber.trim().toUpperCase()
  const phone = normalizedPhone(body.phone)
  if (
    !/^ZCT-[A-F0-9]{24}$/.test(trackingNumber) ||
    phone.length < 7 ||
    phone.length > 30
  ) {
    throw httpError(404, 'No order was found for those tracking details.')
  }

  const order = await Order.findOne({ trackingNumber })
    .select(
      'orderNumber trackingNumber customer.phone status statusHistory shippingZone estimatedDelivery createdAt',
    )
    .lean()
  if (!order || normalizedPhone(order.customer.phone) !== phone) {
    throw httpError(404, 'No order was found for those tracking details.')
  }

  response.json({
    success: true,
    data: {
      orderNumber: order.orderNumber,
      trackingNumber: order.trackingNumber,
      status: order.status,
      statusHistory: order.statusHistory.map((entry) => ({
        status: entry.status,
        note: entry.note,
        changedAt: entry.changedAt,
      })),
      shippingZone: order.shippingZone,
      estimatedDelivery: order.estimatedDelivery,
      createdAt: order.createdAt,
    },
  })
}
