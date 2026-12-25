import { Category } from '../models/index.js'

export async function listCategories(_request, response) {
  const categories = await Category.find({ isActive: true })
    .select('-__v')
    .sort({ sortOrder: 1, name: 1 })
    .lean()

  response.json({ success: true, data: categories })
}
