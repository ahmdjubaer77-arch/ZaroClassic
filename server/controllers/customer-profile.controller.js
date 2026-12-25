import { fileTypeFromBuffer } from 'file-type'
import { User } from '../models/index.js'
import { sanitizeUser, validateEmail } from '../utils/auth.js'
import { httpError } from '../utils/http-error.js'

export function getCustomerProfile(request, response) {
  response.json({
    success: true,
    data: { user: sanitizeUser(request.customer) },
  })
}

export async function updateCustomerProfile(request, response) {
  const body = request.body
  const allowedFields = ['name', 'email', 'phone', 'addresses']
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw httpError(400, 'Request body must be a JSON object.')
  }
  const unknownField = Object.keys(body).find(
    (field) => !allowedFields.includes(field),
  )
  if (unknownField) throw httpError(400, `Unsupported profile field: ${unknownField}.`)
  if (Object.keys(body).length === 0) {
    throw httpError(400, 'At least one profile field is required.')
  }

  if (Object.hasOwn(body, 'name')) {
    if (typeof body.name !== 'string' || !body.name.trim() || body.name.trim().length > 100) {
      throw httpError(400, 'Name must be between 1 and 100 characters.')
    }
    request.customer.name = body.name.trim()
  }
  if (Object.hasOwn(body, 'email')) {
    const email = validateEmail(body.email)
    if (email !== request.customer.email) {
      if (await User.exists({ email, _id: { $ne: request.customer._id } })) {
        throw httpError(409, 'An account with this email address already exists.')
      }
      request.customer.email = email
      request.customer.emailVerifiedAt = null
    }
  }
  if (Object.hasOwn(body, 'phone')) {
    if (typeof body.phone !== 'string' || body.phone.length > 30) {
      throw httpError(400, 'Phone must be a string of at most 30 characters.')
    }
    request.customer.phone = body.phone.trim()
  }
  if (Object.hasOwn(body, 'addresses')) {
    if (!Array.isArray(body.addresses) || body.addresses.length > 20) {
      throw httpError(400, 'Addresses must be an array containing at most 20 entries.')
    }
    const allowedAddressFields = [
      '_id',
      'label',
      'recipientName',
      'phone',
      'line1',
      'line2',
      'city',
      'region',
      'postalCode',
      'country',
      'isDefault',
    ]
    request.customer.addresses = body.addresses.map((address) => {
      if (!address || typeof address !== 'object' || Array.isArray(address)) {
        throw httpError(400, 'Each address must be an object.')
      }
      const unknownAddressField = Object.keys(address).find(
        (field) => !allowedAddressFields.includes(field),
      )
      if (unknownAddressField) {
        throw httpError(400, `Unsupported address field: ${unknownAddressField}.`)
      }
      if (
        Object.hasOwn(address, 'isDefault') &&
        typeof address.isDefault !== 'boolean'
      ) {
        throw httpError(400, 'Address isDefault must be a boolean.')
      }
      return address
    })
    if (request.customer.addresses.filter((address) => address.isDefault).length > 1) {
      throw httpError(400, 'Only one address can be marked as the default.')
    }
  }

  try {
    await request.customer.save()
  } catch (error) {
    if (Object.hasOwn(body, 'email') && error.code === 11000) {
      throw httpError(409, 'An account with this email address already exists.')
    }
    throw error
  }
  response.json({
    success: true,
    data: { user: sanitizeUser(request.customer) },
  })
}

const allowedImageExtensions = new Set(['jpg', 'png', 'webp'])
const allowedImageMimeTypes = new Set(['image/jpeg', 'image/png', 'image/webp'])

export async function getCustomerProfileImage(request, response) {
  const customer = await User.findById(request.customer._id).select(
    '+profileImage.data',
  )
  const image = customer?.profileImage
  if (
    !Buffer.isBuffer(image?.data) ||
    !allowedImageMimeTypes.has(image.contentType)
  ) {
    throw httpError(404, 'No profile image is available.')
  }

  response
    .status(200)
    .set({
      'Cache-Control': 'private, no-store',
      'Content-Length': String(image.data.length),
      'Content-Type': image.contentType,
      'X-Content-Type-Options': 'nosniff',
    })
    .send(image.data)
}

export async function uploadCustomerProfileImage(request, response) {
  if (!request.file?.buffer) {
    throw httpError(400, 'Choose a profile image to upload.')
  }

  const detectedType = await fileTypeFromBuffer(request.file.buffer)
  if (!detectedType || !allowedImageExtensions.has(detectedType.ext)) {
    throw httpError(415, 'Only JPEG, PNG, and WebP profile images are accepted.')
  }

  if (!allowedImageMimeTypes.has(detectedType.mime)) {
    throw httpError(415, 'Only JPEG, PNG, and WebP profile images are accepted.')
  }
  request.customer.profileImage = {
    data: request.file.buffer,
    contentType: detectedType.mime,
  }
  await request.customer.save()

  response.json({
    success: true,
    data: { user: sanitizeUser(request.customer) },
  })
}

export async function removeCustomerProfileImage(request, response) {
  request.customer.set('profileImage', undefined)
  await request.customer.save()

  response.json({
    success: true,
    data: { user: sanitizeUser(request.customer) },
  })
}
