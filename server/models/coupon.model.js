import mongoose from 'mongoose'

const couponSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      trim: true,
      uppercase: true,
      required: true,
      match: /^[A-Z0-9_-]+$/,
      maxlength: 40,
    },
    discountType: {
      type: String,
      enum: ['percentage', 'fixed'],
      required: true,
    },
    value: {
      type: Number,
      required: true,
      min: 0.01,
      validate: {
        validator(value) {
          return this.discountType !== 'percentage' || value <= 100
        },
        message: 'Percentage coupons cannot exceed 100.',
      },
    },
    minimumOrderAmount: { type: Number, min: 0, default: 0 },
    maximumDiscount: { type: Number, min: 0, default: null },
    startsAt: { type: Date, default: null },
    expiresAt: { type: Date, default: null },
    usageLimit: { type: Number, min: 1, validate: Number.isInteger, default: null },
    usageCount: { type: Number, min: 0, validate: Number.isInteger, default: 0 },
    applicableCategories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }],
    applicableProducts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
)

couponSchema.index({ code: 1 }, { unique: true })
couponSchema.index({ isActive: 1, startsAt: 1, expiresAt: 1 })

export default mongoose.models.Coupon ?? mongoose.model('Coupon', couponSchema)
