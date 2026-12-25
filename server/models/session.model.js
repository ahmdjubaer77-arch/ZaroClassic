import mongoose from 'mongoose'

const sessionSchema = new mongoose.Schema(
  {
    kind: { type: String, enum: ['customer', 'admin'], required: true },
    tokenHash: { type: String, required: true, select: false },
    csrfTokenHash: { type: String, required: true, select: false },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      validate: {
        validator(value) {
          return this.kind === 'customer' ? Boolean(value) : !value
        },
        message: 'Session user reference does not match the session kind.',
      },
    },
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null,
      validate: {
        validator(value) {
          return this.kind === 'admin' ? Boolean(value) : !value
        },
        message: 'Session admin reference does not match the session kind.',
      },
    },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
)

sessionSchema.index({ tokenHash: 1 }, { unique: true })
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })
sessionSchema.index({ user: 1, kind: 1 })
sessionSchema.index({ admin: 1, kind: 1 })

export default mongoose.models.Session ?? mongoose.model('Session', sessionSchema)
