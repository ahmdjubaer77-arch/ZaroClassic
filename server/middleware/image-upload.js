import multer from 'multer'
import { httpError } from '../utils/http-error.js'

const allowedMimeTypes = new Set(['image/jpeg', 'image/png', 'image/webp'])

const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 8,
    fields: 0,
  },
  fileFilter(_request, file, callback) {
    if (!allowedMimeTypes.has(file.mimetype)) {
      callback(httpError(415, 'Only JPEG, PNG, and WebP images are accepted.'))
      return
    }

    callback(null, true)
  },
})

export const uploadProfileImage = imageUpload.single('image')

export default imageUpload.array('images', 8)
