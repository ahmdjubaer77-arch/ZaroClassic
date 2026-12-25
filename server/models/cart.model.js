import mongoose from 'mongoose'

const cartItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    sku: { type: String, trim: true, uppercase: true, required: true, maxlength: 80 },
    color: { type: String, trim: true, required: true, maxlength: 60 },
    size: { type: String, trim: true, required: true, maxlength: 30 },
    quantity: { type: Number, min: 1, validate: Number.isInteger, required: true },
  },
  { _id: true },
)

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    items: { type: [cartItemSchema], default: [] },
  },
  { timestamps: true },
)

cartSchema.index({ updatedAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 90 })

export default mongoose.models.Cart ?? mongoose.model('Cart', cartSchema)
