import { Router } from 'express'
import {
  createProduct,
  deleteProduct,
  listAdminProducts,
  updateProduct,
  updateProductStatus,
} from '../controllers/product.controller.js'
import {
  authorizeAdminRoles,
  requireAdmin,
  requireCsrf,
} from '../middleware/session-auth.js'
import uploadImages from '../middleware/image-upload.js'
import {
  deleteUnattachedProductImage,
  deleteProductImage,
  uploadProductImages,
} from '../controllers/product-image.controller.js'

const adminProductRouter = Router()

adminProductRouter.use(requireAdmin)
adminProductRouter.get('/', authorizeAdminRoles('owner', 'admin', 'editor'), listAdminProducts)
adminProductRouter.post(
  '/images',
  requireCsrf,
  authorizeAdminRoles('owner', 'admin', 'editor'),
  uploadImages,
  uploadProductImages,
)
adminProductRouter.delete(
  '/images',
  requireCsrf,
  authorizeAdminRoles('owner', 'admin', 'editor'),
  deleteUnattachedProductImage,
)
adminProductRouter.delete(
  '/:id/images',
  requireCsrf,
  authorizeAdminRoles('owner', 'admin', 'editor'),
  deleteProductImage,
)
adminProductRouter.post(
  '/',
  requireCsrf,
  authorizeAdminRoles('owner', 'admin', 'editor'),
  createProduct,
)
adminProductRouter.put(
  '/:id',
  requireCsrf,
  authorizeAdminRoles('owner', 'admin', 'editor'),
  updateProduct,
)
adminProductRouter.delete(
  '/:id',
  requireCsrf,
  authorizeAdminRoles('owner', 'admin'),
  deleteProduct,
)
adminProductRouter.patch(
  '/:id/status',
  requireCsrf,
  authorizeAdminRoles('owner', 'admin'),
  updateProductStatus,
)

export default adminProductRouter
