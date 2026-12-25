import mongoose from 'mongoose'
import { randomBytes } from 'node:crypto'

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, required: true, maxlength: 100 },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 254,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    phone: { type: String, trim: true, required: true, maxlength: 30 },
    address: {
      line1: { type: String, trim: true, required: true, maxlength: 150 },
      line2: { type: String, trim: true, maxlength: 150 },
      city: { type: String, trim: true, required: true, maxlength: 100 },
      region: { type: String, trim: true, maxlength: 100 },
      postalCode: { type: String, trim: true, maxlength: 20 },
      country: { type: String, trim: true, required: true, maxlength: 100 },
    },
  },
  { _id: false },
)

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      default: null,
    },
    name: { type: String, trim: true, required: true, maxlength: 160 },
    slug: { type: String, trim: true, maxlength: 180 },
    image: { type: String, trim: true, required: true, maxlength: 2048 },
    sku: { type: String, trim: true, uppercase: true, required: true, maxlength: 80 },
    color: { type: String, trim: true, required: true, maxlength: 60 },
    size: { type: String, trim: true, required: true, maxlength: 30 },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1, validate: Number.isInteger },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false },
)

const orderStatusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'],
      required: true,
    },
    note: { type: String, trim: true, maxlength: 300, default: '' },
    actorType: {
      type: String,
      enum: ['system', 'customer', 'admin'],
      required: true,
    },
    actor: { type: mongoose.Schema.Types.ObjectId, default: null },
    changedAt: { type: Date, required: true, default: Date.now },
  },
  { _id: false },
)

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, trim: true, uppercase: true, required: true },
    trackingNumber: { type: String, trim: true, uppercase: true, required: true },
    idempotencyKey: { type: String, trim: true, required: true, select: false },
    idempotencyFingerprint: { type: String, required: true, select: false },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    customer: { type: customerSchema, required: true },
    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator: (items) => items.length > 0,
        message: 'An order must contain at least one item.',
      },
    },
    subtotal: { type: Number, required: true, min: 0 },
    shippingFee: { type: Number, required: true, min: 0, default: 0 },
    shippingZone: {
      code: { type: String, trim: true, required: true, maxlength: 40 },
      name: { type: String, trim: true, required: true, maxlength: 80 },
    },
    estimatedDelivery: {
      from: { type: Date, required: true },
      to: { type: Date, required: true },
    },
    total: { type: Number, required: true, min: 0 },
    paymentMethod: {
      type: String,
      enum: ['cash_on_delivery', 'card', 'bank_transfer', 'mobile_wallet'],
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'],
      default: 'pending',
      required: true,
    },
    statusHistory: { type: [orderStatusHistorySchema], default: [] },
    notes: { type: String, trim: true, maxlength: 2000, default: '' },
  },
  { timestamps: true },
)

orderSchema.index({ orderNumber: 1 }, { unique: true })
orderSchema.index(
  { trackingNumber: 1 },
  { unique: true, partialFilterExpression: { trackingNumber: { $type: 'string' } } },
)
orderSchema.index(
  { idempotencyKey: 1 },
  { unique: true, partialFilterExpression: { idempotencyKey: { $type: 'string' } } },
)
orderSchema.index({ user: 1, createdAt: -1 })
orderSchema.index({ status: 1, createdAt: -1 })

orderSchema.pre('validate', function ensureTrackingMetadata() {
  if (!this.trackingNumber) {
    this.trackingNumber = `ZCT-${randomBytes(12).toString('hex').toUpperCase()}`
  }
  if (!this.shippingZone?.code || !this.shippingZone?.name) {
    const isInsideDhaka =
      this.customer?.address?.city?.trim().toLowerCase() === 'dhaka'
    this.shippingZone = {
      code: isInsideDhaka ? 'inside_dhaka' : 'outside_dhaka',
      name: isInsideDhaka ? 'Inside Dhaka' : 'Outside Dhaka',
    }
  }
  if (!this.estimatedDelivery?.from || !this.estimatedDelivery?.to) {
    const isInsideDhaka = this.shippingZone.code === 'inside_dhaka'
    const baseDate = this.createdAt ?? new Date()
    const from = new Date(baseDate)
    const to = new Date(baseDate)
    from.setUTCDate(from.getUTCDate() + (isInsideDhaka ? 1 : 3))
    to.setUTCDate(to.getUTCDate() + (isInsideDhaka ? 3 : 7))
    this.estimatedDelivery = { from, to }
  }
  if (this.statusHistory.length === 0) {
    this.statusHistory.push({
      status: this.status,
      actorType: 'system',
      note: 'Order created',
      changedAt: this.createdAt ?? new Date(),
    })
  }
})

export default mongoose.models.Order ?? mongoose.model('Order', orderSchema)
