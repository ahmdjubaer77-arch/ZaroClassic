import { Router } from 'express'
import {
  getShippingSettings,
  updateShippingSettings,
} from '../controllers/shipping-settings.controller.js'
import {
  authorizeAdminRoles,
  requireAdmin,
  requireCsrf,
} from '../middleware/session-auth.js'

const adminSettingsRouter = Router()
const canManageSettings = authorizeAdminRoles('owner', 'admin')

adminSettingsRouter.use(requireAdmin, canManageSettings)
adminSettingsRouter.get('/shipping', getShippingSettings)
adminSettingsRouter.put('/shipping', requireCsrf, updateShippingSettings)

export default adminSettingsRouter
