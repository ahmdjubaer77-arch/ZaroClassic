import dotenv from 'dotenv'

dotenv.config()

const port = Number(process.env.PORT ?? 5000)
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535.')
}

const nodeEnv = process.env.NODE_ENV ?? 'development'
if (!['development', 'production', 'test'].includes(nodeEnv)) {
  throw new Error('NODE_ENV must be development, production, or test.')
}

export const env = {
  port,
  nodeEnv,
  mongoUri: process.env.MONGODB_URI?.trim(),
  frontendUrl: process.env.FRONTEND_URL?.trim() ?? 'http://localhost:5173',
  sessionDurationMs: 7 * 24 * 60 * 60 * 1000,
  smtp: {
    host: process.env.SMTP_HOST?.trim(),
    port: Number(process.env.SMTP_PORT ?? 587),
    user: process.env.SMTP_USER?.trim(),
    password: process.env.SMTP_PASSWORD,
    from: process.env.SMTP_FROM?.trim(),
  },
  bootstrapAdmin: {
    name: process.env.INITIAL_ADMIN_NAME?.trim(),
    email: process.env.INITIAL_ADMIN_EMAIL?.trim(),
    password: process.env.INITIAL_ADMIN_PASSWORD,
    role: process.env.INITIAL_ADMIN_ROLE?.trim() ?? 'owner',
  },
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME?.trim(),
    apiKey: process.env.CLOUDINARY_API_KEY?.trim(),
    apiSecret: process.env.CLOUDINARY_API_SECRET?.trim(),
  },
  corsOrigins: (process.env.CORS_ORIGINS ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
}
