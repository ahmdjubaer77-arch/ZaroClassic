import { Router } from 'express'
import {
  listAdminBanners,
  listAdminCategories,
  listAdminCoupons,
  listAdminCustomers,
  listAdminReviews,
  getAdminAnalytics,
  updateAdminReviewStatus,
} from '../controllers/admin-resources.controller.js'
import {
  authorizeAdminRoles,
  requireAdmin,
  requireCsrf,
} from '../middleware/session-auth.js'

const adminResourcesRouter = Router()
const canViewCustomerData = authorizeAdminRoles('owner', 'admin')
const canViewReviews = authorizeAdminRoles('owner', 'admin')

adminResourcesRouter.use(requireAdmin)
adminResourcesRouter.get('/analytics', getAdminAnalytics)
adminResourcesRouter.get('/categories', listAdminCategories)
adminResourcesRouter.get('/customers', canViewCustomerData, listAdminCustomers)
adminResourcesRouter.get('/coupons', canViewCustomerData, listAdminCoupons)
adminResourcesRouter.get('/reviews', canViewReviews, listAdminReviews)
adminResourcesRouter.patch(
  '/reviews/:reviewId/status',
  requireCsrf,
  canViewReviews,
  updateAdminReviewStatus,
)
adminResourcesRouter.get('/banners', listAdminBanners)

export default adminResourcesRouter
