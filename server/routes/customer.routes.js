import { Router } from 'express'
import {
  getCustomerProfile,
  getCustomerProfileImage,
  removeCustomerProfileImage,
  uploadCustomerProfileImage,
  updateCustomerProfile,
} from '../controllers/customer-profile.controller.js'
import {
  cancelCustomerOrder,
  getCustomerOrder,
  listCustomerOrders,
} from '../controllers/order-management.controller.js'
import {
  addCustomerWishlistItem,
  getCustomerWishlist,
  removeCustomerWishlistItem,
} from '../controllers/customer-account.controller.js'
import { requireCsrf, requireCustomer } from '../middleware/session-auth.js'
import { uploadProfileImage } from '../middleware/image-upload.js'

const customerRouter = Router()

customerRouter.use(requireCustomer)
customerRouter.get('/profile', getCustomerProfile)
customerRouter.get('/profile/image', getCustomerProfileImage)
customerRouter.patch('/profile', requireCsrf, updateCustomerProfile)
customerRouter.post(
  '/profile/image',
  requireCsrf,
  uploadProfileImage,
  uploadCustomerProfileImage,
)
customerRouter.delete(
  '/profile/image',
  requireCsrf,
  removeCustomerProfileImage,
)
customerRouter.get('/wishlist', getCustomerWishlist)
customerRouter.post('/wishlist/:slug', requireCsrf, addCustomerWishlistItem)
customerRouter.delete(
  '/wishlist/:slug',
  requireCsrf,
  removeCustomerWishlistItem,
)
customerRouter.get('/orders', listCustomerOrders)
customerRouter.get('/orders/:orderNumber', getCustomerOrder)
customerRouter.post(
  '/orders/:orderNumber/cancel',
  requireCsrf,
  cancelCustomerOrder,
)

export default customerRouter
