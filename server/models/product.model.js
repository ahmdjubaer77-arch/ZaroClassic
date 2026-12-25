import mongoose from 'mongoose'

const variantSchema = new mongoose.Schema(
  {
    sku: { type: String, trim: true, uppercase: true, required: true, maxlength: 80 },
    color: {
      name: { type: String, trim: true, required: true, maxlength: 60 },
      hex: {
        type: String,
        trim: true,
        uppercase: true,
        match: /^#[0-9A-F]{6}$/,
      },
    },
    size: { type: String, trim: true, required: true, maxlength: 30 },
    stock: { type: Number, min: 0, validate: Number.isInteger, default: 0 },
  },
  { _id: true },
)

const imageAssetSchema = new mongoose.Schema(
  {
    url: { type: String, trim: true, required: true, maxlength: 2048 },
    publicId: { type: String, trim: true, required: true, maxlength: 255 },
  },
  { _id: false },
)

const productSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, required: true, maxlength: 160 },
    slug: {
      type: String,
      trim: true,
      lowercase: true,
      required: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      maxlength: 180,
    },
    description: { type: String, trim: true, required: true, maxlength: 10000 },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
      index: true,
    },
    price: { type: Number, required: true, min: 0 },
    discountPrice: {
      type: Number,
      min: 0,
      validate: {
        validator(value) {
          return value == null || value <= this.price
        },
        message: 'Discount price must not exceed the regular price.',
      },
    },
    images: {
      type: [{ type: String, trim: true, maxlength: 2048 }],
      required: true,
      validate: [
        {
          validator: (images) => images.length > 0,
          message: 'At least one product image is required.',
        },
        {
          validator: (images) => images.every(Boolean),
          message: 'Product images cannot be empty.',
        },
      ],
    },
    imageAssets: { type: [imageAssetSchema], default: [] },
    variants: {
      type: [variantSchema],
      required: true,
      validate: {
        validator: (variants) => variants.length > 0,
        message: 'At least one product variant is required.',
      },
    },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
)

productSchema.index({ slug: 1 }, { unique: true })
productSchema.index({ category: 1, isActive: 1, createdAt: -1 })
productSchema.index({ isFeatured: 1, isActive: 1, createdAt: -1 })
productSchema.index({ 'variants.sku': 1 }, { unique: true })

export default mongoose.models.Product ??
  mongoose.model('Product', productSchema)
