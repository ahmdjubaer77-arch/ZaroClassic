import { Readable } from 'node:stream'
import mongoose from 'mongoose'
import { fileTypeFromBuffer } from 'file-type'
import { getCloudinary } from '../config/cloudinary.js'
import { Product } from '../models/index.js'
import { httpError } from '../utils/http-error.js'

const allowedExtensions = new Set(['jpg', 'png', 'webp'])
const productImageFolder = 'zaroclassic/products'

function uploadBuffer(cloudinary, buffer) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: productImageFolder,
        resource_type: 'image',
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
      },
      (error, result) => {
        if (error) {
          reject(error)
          return
        }
        resolve(result)
      },
    )

    Readable.from(buffer).pipe(stream)
  })
}

async function removeCloudinaryAsset(cloudinary, publicId) {
  return cloudinary.uploader.destroy(publicId, {
    resource_type: 'image',
    invalidate: true,
  })
}

export async function uploadProductImages(request, response) {
  if (!request.files?.length) {
    throw httpError(400, 'Upload at least one image using the images field.')
  }

  for (const file of request.files) {
    const detectedType = await fileTypeFromBuffer(file.buffer)
    if (!detectedType || !allowedExtensions.has(detectedType.ext)) {
      throw httpError(415, 'An uploaded file is not a supported image format.')
    }
  }

  const cloudinary = getCloudinary()
  const outcomes = await Promise.allSettled(
    request.files.map((file) => uploadBuffer(cloudinary, file.buffer)),
  )
  const successfulUploads = outcomes
    .filter((outcome) => outcome.status === 'fulfilled')
    .map((outcome) => outcome.value)
  const failedUpload = outcomes.some((outcome) => outcome.status === 'rejected')

  if (failedUpload) {
    const cleanupResults = await Promise.allSettled(
      successfulUploads.map((asset) =>
        removeCloudinaryAsset(cloudinary, asset.public_id),
      ),
    )
    if (cleanupResults.some((result) => result.status === 'rejected')) {
      console.error('Cloudinary cleanup failed after a partial product image upload.')
    }
    console.error('One or more product image uploads failed in Cloudinary.')
    throw httpError(502, 'One or more product images could not be uploaded.')
  }

  const images = successfulUploads.map((asset) => ({
    url: asset.secure_url,
    publicId: asset.public_id,
  }))

  response.status(201).json({ success: true, data: images })
}

export async function deleteUnattachedProductImage(request, response) {
  const { publicId } = request.body ?? {}
  if (
    typeof publicId !== 'string' ||
    !/^zaroclassic\/products\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*$/.test(publicId) ||
    publicId.length > 255
  ) {
    throw httpError(400, 'A valid uploaded product image publicId is required.')
  }
  if (await Product.exists({ 'imageAssets.publicId': publicId })) {
    throw httpError(409, 'This image is already attached to a product.')
  }

  const cloudResult = await removeCloudinaryAsset(getCloudinary(), publicId)
  if (!['ok', 'not found'].includes(cloudResult.result)) {
    throw httpError(502, 'The uploaded image could not be removed from storage.')
  }
  response.json({ success: true, data: { publicId, deleted: true } })
}

export async function deleteProductImage(request, response) {
  if (!mongoose.isValidObjectId(request.params.id)) {
    throw httpError(400, 'Invalid product ID.')
  }
  const { publicId } = request.body ?? {}
  if (
    typeof publicId !== 'string' ||
    !/^zaroclassic\/products\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*$/.test(publicId) ||
    publicId.length > 255
  ) {
    throw httpError(400, 'A valid uploaded product image publicId is required.')
  }

  const cloudinary = getCloudinary()
  const product = await Product.findById(request.params.id)
  if (!product) throw httpError(404, 'Product not found.')

  const assetIndex = product.imageAssets.findIndex(
    (asset) => asset.publicId === publicId,
  )
  if (assetIndex < 0) {
    throw httpError(404, 'Image is not associated with this product.')
  }

  const asset = product.imageAssets[assetIndex]
  const imageIndex = product.images.indexOf(asset.url)
  if (imageIndex < 0) {
    throw httpError(409, 'Product image metadata is inconsistent.')
  }
  if (product.images.length <= 1) {
    throw httpError(409, 'A product must retain at least one image.')
  }

  const previousImages = [...product.images]
  const previousAssets = product.imageAssets.map((item) => item.toObject())
  product.images.splice(imageIndex, 1)
  product.imageAssets.splice(assetIndex, 1)
  await product.save()

  try {
    const cloudResult = await removeCloudinaryAsset(cloudinary, publicId)
    if (!['ok', 'not found'].includes(cloudResult.result)) {
      throw new Error('Cloudinary did not confirm image deletion.')
    }
  } catch (error) {
    product.images = previousImages
    product.imageAssets = previousAssets
    try {
      await product.save()
    } catch (rollbackError) {
      console.error('Failed to restore product image references after a Cloudinary deletion error.')
      console.error(rollbackError.name)
    }
    console.error(`Cloudinary product image deletion failed (${error.name}).`)
    throw httpError(502, 'The image could not be deleted from storage.')
  }

  response.json({
    success: true,
    data: { productId: product.id, publicId, deleted: true },
  })
}
