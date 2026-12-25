import mongoose from 'mongoose'

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, required: true, maxlength: 100 },
    slug: {
      type: String,
      trim: true,
      lowercase: true,
      required: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      maxlength: 120,
    },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    image: { type: String, trim: true, maxlength: 2048, default: '' },
    parent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
    },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, min: 0, default: 0 },
  },
  { timestamps: true },
)

categorySchema.index({ slug: 1 }, { unique: true })
categorySchema.index({ parent: 1, isActive: 1, sortOrder: 1 })

export default mongoose.models.Category ??
  mongoose.model('Category', categorySchema)
