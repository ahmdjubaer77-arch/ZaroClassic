import { Router } from 'express'
import {
  getProductBySlug,
  listProducts,
} from '../controllers/product.controller.js'

const productRouter = Router()

productRouter.get('/', listProducts)
productRouter.get('/:slug', getProductBySlug)

export default productRouter
