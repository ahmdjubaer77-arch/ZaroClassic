import mongoose from 'mongoose'

const bannerSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, required: true, maxlength: 160 },
    subtitle: { type: String, trim: true, maxlength: 500, default: '' },
    image: { type: String, trim: true, required: true, maxlength: 2048 },
    mobileImage: { type: String, trim: true, maxlength: 2048, default: '' },
    link: { type: String, trim: true, maxlength: 2048, default: '' },
    placement: {
      type: String,
      enum: ['home_hero', 'home_campaign', 'shop', 'other'],
      required: true,
    },
    startsAt: { type: Date, default: null },
    endsAt: { type: Date, default: null },
    sortOrder: { type: Number, min: 0, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
)

bannerSchema.index({ placement: 1, isActive: 1, sortOrder: 1 })

export default mongoose.models.Banner ?? mongoose.model('Banner', bannerSchema)
