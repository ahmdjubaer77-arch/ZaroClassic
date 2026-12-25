import { v2 as cloudinary } from 'cloudinary'
import { env } from './env.js'
import { httpError } from '../utils/http-error.js'

export function getCloudinary() {
  const { cloudName, apiKey, apiSecret } = env.cloudinary
  if (!cloudName || !apiKey || !apiSecret) {
    throw httpError(503, 'Image storage is not configured.')
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  })

  return cloudinary
}
