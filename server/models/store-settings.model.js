import mongoose from 'mongoose'

const shippingZoneSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      trim: true,
      lowercase: true,
      required: true,
      match: /^[a-z][a-z0-9_-]{1,39}$/,
    },
    name: { type: String, trim: true, required: true, maxlength: 80 },
    cities: {
      type: [{ type: String, trim: true, lowercase: true, maxlength: 100 }],
      default: [],
    },
    deliveryFee: { type: Number, min: 0, default: null },
    estimatedMinDays: { type: Number, min: 0, max: 60, validate: Number.isInteger, required: true },
    estimatedMaxDays: { type: Number, min: 0, max: 60, validate: Number.isInteger, required: true },
    isFallback: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { _id: false },
)

const storeSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, enum: ['default'], default: 'default', unique: true },
    storeName: { type: String, trim: true, maxlength: 120, default: 'ZaroClassic' },
    supportEmail: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 254,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    supportPhone: { type: String, trim: true, maxlength: 30, default: '' },
    currency: { type: String, uppercase: true, trim: true, match: /^[A-Z]{3}$/, default: 'BDT' },
    defaultShippingFee: { type: Number, min: 0, default: 0 },
    freeShippingThreshold: { type: Number, min: 0, default: null },
    shippingZones: {
      type: [shippingZoneSchema],
      default: [
        {
          code: 'inside_dhaka',
          name: 'Inside Dhaka',
          cities: ['dhaka'],
          deliveryFee: null,
          estimatedMinDays: 1,
          estimatedMaxDays: 3,
          isFallback: false,
          isActive: true,
        },
        {
          code: 'outside_dhaka',
          name: 'Outside Dhaka',
          cities: [],
          deliveryFee: null,
          estimatedMinDays: 3,
          estimatedMaxDays: 7,
          isFallback: true,
          isActive: true,
        },
      ],
    },
    taxRate: { type: Number, min: 0, max: 100, default: 0 },
    announcementText: { type: String, trim: true, maxlength: 300, default: '' },
    isStoreOpen: { type: Boolean, default: true },
  },
  { timestamps: true },
)

export default mongoose.models.StoreSettings ??
  mongoose.model('StoreSettings', storeSettingsSchema)
