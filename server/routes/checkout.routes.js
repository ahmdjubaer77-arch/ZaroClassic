import { Router } from 'express'
import {
  createOrder,
  quoteCheckout,
} from '../controllers/checkout.controller.js'
import {
  optionalCsrf,
  optionalCustomer,
} from '../middleware/session-auth.js'
import { rateLimit } from 'express-rate-limit'

const checkoutRouter = Router()
const orderRouter = Router()
const checkoutLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: { message: 'Too many checkout requests. Please try again later.' },
  },
})

checkoutRouter.post('/quote', checkoutLimiter, quoteCheckout)
orderRouter.post(
  '/',
  checkoutLimiter,
  optionalCustomer,
  optionalCsrf,
  createOrder,
)

export { checkoutRouter, orderRouter }
