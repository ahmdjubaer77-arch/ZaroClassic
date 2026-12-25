import { Router } from 'express'
import {
  loginCustomer,
  logoutCustomer,
  changeCustomerPassword,
  registerCustomer,
  requestPasswordReset,
  resetPassword,
} from '../controllers/customer-auth.controller.js'
import { requireCsrf, requireCustomer } from '../middleware/session-auth.js'
import { createAuthRateLimit } from '../middleware/auth-rate-limit.js'

const customerAuthRouter = Router()
const loginLimiter = createAuthRateLimit(10)
const resetLimiter = createAuthRateLimit(5)

customerAuthRouter.post('/register', loginLimiter, registerCustomer)
customerAuthRouter.post('/login', loginLimiter, loginCustomer)
customerAuthRouter.post('/logout', requireCustomer, requireCsrf, logoutCustomer)
customerAuthRouter.post(
  '/password/change',
  requireCustomer,
  requireCsrf,
  changeCustomerPassword,
)
customerAuthRouter.post('/password/forgot', resetLimiter, requestPasswordReset)
customerAuthRouter.post('/password/reset', resetLimiter, resetPassword)
customerAuthRouter.get('/me', requireCustomer, (request, response) => {
  response.json({
    success: true,
    data: {
      user: {
        id: request.customer.id,
        name: request.customer.name,
        email: request.customer.email,
      },
    },
  })
})

export default customerAuthRouter
