import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { trackOrder } from '../controllers/order-management.controller.js'

const trackingRouter = Router()
const trackingLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: { message: 'Too many tracking requests. Please try again later.' },
  },
})

trackingRouter.post('/', trackingLimiter, trackOrder)

export default trackingRouter
