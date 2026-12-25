import { Router } from 'express'
import {
  createAdminCategory,
  updateAdminCategory,
  updateAdminCategoryStatus,
} from '../controllers/admin-category.controller.js'
import {
  authorizeAdminRoles,
  requireAdmin,
  requireCsrf,
} from '../middleware/session-auth.js'

const adminCategoryRouter = Router()
const canManageCategories = authorizeAdminRoles('owner', 'admin', 'editor')
const canChangeCategoryStatus = authorizeAdminRoles('owner', 'admin')

adminCategoryRouter.use(requireAdmin)
adminCategoryRouter.post('/', requireCsrf, canManageCategories, createAdminCategory)
adminCategoryRouter.put('/:categoryId', requireCsrf, canManageCategories, updateAdminCategory)
adminCategoryRouter.patch(
  '/:categoryId/status',
  requireCsrf,
  canChangeCategoryStatus,
  updateAdminCategoryStatus,
)

export default adminCategoryRouter
