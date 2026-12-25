import { Router } from 'express'
import {
  loginAdmin,
  logoutAdmin,
} from '../controllers/admin-auth.controller.js'
import { requireAdmin, requireCsrf } from '../middleware/session-auth.js'
import { sanitizeAdmin } from '../utils/auth.js'
import { createAuthRateLimit } from '../middleware/auth-rate-limit.js'

const adminAuthRouter = Router()

adminAuthRouter.post('/login', createAuthRateLimit(10), loginAdmin)
adminAuthRouter.post('/logout', requireAdmin, requireCsrf, logoutAdmin)
adminAuthRouter.get('/me', requireAdmin, (request, response) => {
  response.json({
    success: true,
    data: { admin: sanitizeAdmin(request.admin) },
  })
})

export default adminAuthRouter
