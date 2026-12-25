import cors from 'cors'
import cookieParser from 'cookie-parser'
import express from 'express'
import { env } from './config/env.js'
import { errorHandler } from './middleware/error-handler.js'
import { notFound } from './middleware/not-found.js'
import { requestLogger } from './middleware/request-logger.js'
import adminProductRouter from './routes/admin-product.routes.js'
import adminAuthRouter from './routes/admin-auth.routes.js'
import adminOrderRouter from './routes/admin-order.routes.js'
import adminSettingsRouter from './routes/admin-settings.routes.js'
import adminResourcesRouter from './routes/admin-resources.routes.js'
import adminCategoryRouter from './routes/admin-category.routes.js'
import adminInventoryRouter from './routes/admin-inventory.routes.js'
import categoryRouter from './routes/category.routes.js'
import customerAuthRouter from './routes/customer-auth.routes.js'
import customerRouter from './routes/customer.routes.js'
import {
  checkoutRouter,
  orderRouter,
} from './routes/checkout.routes.js'
import healthRouter from './routes/health.routes.js'
import productRouter from './routes/product.routes.js'
import trackingRouter from './routes/tracking.routes.js'

const app = express()

app.disable('x-powered-by')

if (env.nodeEnv === 'development') {
  app.use(requestLogger)
}

app.use(
  cors({
    credentials: true,
    origin(origin, callback) {
      if (!origin || env.corsOrigins.includes(origin)) {
        callback(null, true)
        return
      }

      const error = new Error('Origin is not allowed by CORS.')
      error.status = 403
      callback(error)
    },
  }),
)
app.use(express.json({ limit: '1mb' }))
app.use(cookieParser())
app.use('/api/v1/health', healthRouter)
app.use('/api/auth', customerAuthRouter)
app.use('/api/customer', customerRouter)
app.use('/api/admin/auth', adminAuthRouter)
app.use('/api/checkout', checkoutRouter)
app.use('/api/orders', orderRouter)
app.use('/api/tracking', trackingRouter)
app.use('/api/products', productRouter)
app.use('/api/categories', categoryRouter)
app.use('/api/admin/products', adminProductRouter)
app.use('/api/admin/categories', adminCategoryRouter)
app.use('/api/admin/inventory', adminInventoryRouter)
app.use('/api/admin/orders', adminOrderRouter)
app.use('/api/admin/settings', adminSettingsRouter)
app.use('/api/admin', adminResourcesRouter)
app.use(notFound)
app.use(errorHandler)

export default app
