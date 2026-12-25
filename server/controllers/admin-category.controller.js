import mongoose from 'mongoose'
import { Category, Product } from '../models/index.js'
import { httpError } from '../utils/http-error.js'

const editableFields = [
  'name',
  'slug',
  'description',
  'image',
  'parent',
  'isFeatured',
  'isActive',
  'sortOrder',
]

function validateCategoryBody(body, { creating = false, categoryId = null } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw httpError(400, 'Request body must be a JSON object.')
  }
  const unknown = Object.keys(body).find((field) => !editableFields.includes(field))
  if (unknown) throw httpError(400, `Unsupported category field: ${unknown}.`)
  if (creating && (!Object.hasOwn(body, 'name') || !Object.hasOwn(body, 'slug'))) {
    throw httpError(400, 'Category name and slug are required.')
  }
  if (Object.keys(body).length === 0) {
    throw httpError(400, 'At least one category field is required.')
  }

  const normalized = { ...body }
  if (Object.hasOwn(body, 'name')) {
    if (typeof body.name !== 'string' || !body.name.trim() || body.name.trim().length > 100) {
      throw httpError(400, 'Category name must be between 1 and 100 characters.')
    }
    normalized.name = body.name.trim()
  }
  if (Object.hasOwn(body, 'slug')) {
    if (typeof body.slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(body.slug.trim())) {
      throw httpError(400, 'Category slug must contain only letters, numbers, and hyphens.')
    }
    normalized.slug = body.slug.trim().toLowerCase()
  }
  if (Object.hasOwn(body, 'description')) {
    if (typeof body.description !== 'string' || body.description.length > 2000) {
      throw httpError(400, 'Category description must be at most 2000 characters.')
    }
    normalized.description = body.description.trim()
  }
  if (Object.hasOwn(body, 'image')) {
    if (typeof body.image !== 'string' || body.image.length > 2048) {
      throw httpError(400, 'Category image must be a URL of at most 2048 characters.')
    }
    if (body.image.trim()) {
      let imageUrl
      try {
        imageUrl = new URL(body.image.trim())
      } catch {
        throw httpError(400, 'Category image must be a valid HTTPS URL.')
      }
      if (imageUrl.protocol !== 'https:' || imageUrl.username || imageUrl.password) {
        throw httpError(400, 'Category image must be a valid HTTPS URL.')
      }
      normalized.image = imageUrl.toString()
    } else {
      normalized.image = ''
    }
  }
  if (Object.hasOwn(body, 'parent')) {
    if (body.parent === null || body.parent === '') {
      normalized.parent = null
    } else if (
      typeof body.parent !== 'string' ||
      !mongoose.isValidObjectId(body.parent) ||
      body.parent === categoryId
    ) {
      throw httpError(400, 'Category parent must be a valid, different category ID.')
    }
  }
  for (const field of ['isFeatured', 'isActive']) {
    if (Object.hasOwn(body, field) && typeof body[field] !== 'boolean') {
      throw httpError(400, `${field} must be a boolean.`)
    }
  }
  if (Object.hasOwn(body, 'sortOrder')) {
    if (!Number.isSafeInteger(body.sortOrder) || body.sortOrder < 0 || body.sortOrder > 100000) {
      throw httpError(400, 'Category sort order must be a whole number between 0 and 100000.')
    }
  }

  return normalized
}

async function ensureParentExists(parentId) {
  if (parentId && !(await Category.exists({ _id: parentId }))) {
    throw httpError(400, 'Parent category does not exist.')
  }
}

export async function createAdminCategory(request, response) {
  const body = validateCategoryBody(request.body, { creating: true })
  if (await Category.exists({ slug: body.slug })) {
    throw httpError(409, 'A category with this slug already exists.')
  }
  await ensureParentExists(body.parent)
  const category = await Category.create(body)
  response.status(201).json({ success: true, data: category.toObject({ versionKey: false }) })
}

export async function updateAdminCategory(request, response) {
  if (!mongoose.isValidObjectId(request.params.categoryId)) {
    throw httpError(400, 'Invalid category ID.')
  }
  const body = validateCategoryBody(request.body, {
    categoryId: request.params.categoryId,
  })
  const category = await Category.findById(request.params.categoryId)
  if (!category) throw httpError(404, 'Category not found.')
  if (body.slug && body.slug !== category.slug) {
    if (await Category.exists({ slug: body.slug, _id: { $ne: category._id } })) {
      throw httpError(409, 'A category with this slug already exists.')
    }
  }
  await ensureParentExists(body.parent)
  category.set(body)
  await category.save()
  response.json({ success: true, data: category.toObject({ versionKey: false }) })
}

export async function updateAdminCategoryStatus(request, response) {
  if (!mongoose.isValidObjectId(request.params.categoryId)) {
    throw httpError(400, 'Invalid category ID.')
  }
  if (
    !request.body ||
    typeof request.body !== 'object' ||
    Array.isArray(request.body) ||
    Object.keys(request.body).length !== 1 ||
    typeof request.body.isActive !== 'boolean'
  ) {
    throw httpError(400, 'Request body must contain only a boolean isActive field.')
  }
  if (!request.body.isActive) {
    const hasActiveProducts = await Product.exists({
      category: request.params.categoryId,
      isActive: true,
    })
    if (hasActiveProducts) {
      throw httpError(409, 'Move or archive active products before deactivating this category.')
    }
  }
  const category = await Category.findByIdAndUpdate(
    request.params.categoryId,
    { $set: { isActive: request.body.isActive } },
    { new: true, runValidators: true },
  ).select('-__v')
  if (!category) throw httpError(404, 'Category not found.')
  response.json({ success: true, data: category })
}
