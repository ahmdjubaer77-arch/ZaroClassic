import { Router } from 'express'
import {
  adjustInventory,
  listInventoryAdjustments,
} from '../controllers/admin-inventory.controller.js'
import {
  authorizeAdminRoles,
  requireAdmin,
  requireCsrf,
} from '../middleware/session-auth.js'

const adminInventoryRouter = Router()
const canAdjustInventory = authorizeAdminRoles('owner', 'admin')

adminInventoryRouter.use(requireAdmin)
adminInventoryRouter.get('/adjustments', listInventoryAdjustments)
adminInventoryRouter.patch(
  '/:productId/variants/:sku',
  requireCsrf,
  canAdjustInventory,
  adjustInventory,
)

export default adminInventoryRouter
