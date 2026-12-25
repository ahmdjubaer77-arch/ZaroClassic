import mongoose from 'mongoose'

const inventoryAdjustmentSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    sku: { type: String, trim: true, uppercase: true, required: true, maxlength: 80 },
    delta: { type: Number, required: true, validate: Number.isInteger },
    previousStock: { type: Number, required: true, min: 0, validate: Number.isInteger },
    newStock: { type: Number, required: true, min: 0, validate: Number.isInteger },
    reason: { type: String, trim: true, required: true, maxlength: 200 },
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      required: true,
    },
  },
  { timestamps: true },
)

inventoryAdjustmentSchema.index({ product: 1, sku: 1, createdAt: -1 })

export default mongoose.models.InventoryAdjustment ??
  mongoose.model('InventoryAdjustment', inventoryAdjustmentSchema)
