import mongoose from 'mongoose'

const adminSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, required: true, maxlength: 100 },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      required: true,
      maxlength: 254,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ['owner', 'admin', 'editor'],
      default: 'editor',
      required: true,
    },
    permissions: { type: [String], default: [] },
    lastLoginAt: { type: Date, default: null },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
)

adminSchema.index({ email: 1 }, { unique: true })

export default mongoose.models.Admin ?? mongoose.model('Admin', adminSchema)
