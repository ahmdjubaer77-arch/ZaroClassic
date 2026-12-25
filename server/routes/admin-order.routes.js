import { Router } from 'express'
import {
  generateAdminInvoice,
  getAdminOrder,
  listAdminOrders,
  updateAdminOrderStatus,
} from '../controllers/order-management.controller.js'
import {
  authorizeAdminRoles,
  requireAdmin,
  requireCsrf,
} from '../middleware/session-auth.js'

const adminOrderRouter = Router()
const canManageOrders = authorizeAdminRoles('owner', 'admin')
const canViewOrders = authorizeAdminRoles('owner', 'admin', 'editor')

adminOrderRouter.use(requireAdmin)
adminOrderRouter.get('/', canViewOrders, listAdminOrders)
adminOrderRouter.get('/:orderId/invoice', canViewOrders, generateAdminInvoice)
adminOrderRouter.get('/:orderId', canViewOrders, getAdminOrder)
adminOrderRouter.patch(
  '/:orderId/status',
  requireCsrf,
  canManageOrders,
  updateAdminOrderStatus,
)

export default adminOrderRouter
