import { rateLimit } from 'express-rate-limit'

export function createAuthRateLimit(limit) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      error: { message: 'Too many authentication requests. Please try again later.' },
    },
  })
}
