import { Product, User } from '../models/index.js'
import { httpError } from '../utils/http-error.js'

function validateProductSlug(slug) {
  if (typeof slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw httpError(400, 'Invalid product slug.')
  }
  return slug
}

export async function getCustomerWishlist(request, response) {
  const customer = await User.findById(request.customer._id)
    .select('wishlist')
    .populate({
      path: 'wishlist',
      match: { isActive: true },
      select: 'name slug price discountPrice images',
    })
    .lean()

  response.json({
    success: true,
    data: {
      products: (customer?.wishlist ?? []).filter(Boolean).map((product) => ({
        id: product._id.toString(),
        name: product.name,
        slug: product.slug,
        price: product.price,
        discountPrice: product.discountPrice ?? null,
        image: product.images[0],
      })),
    },
  })
}

export async function addCustomerWishlistItem(request, response) {
  const slug = validateProductSlug(request.params.slug)
  const product = await Product.findOne({ slug, isActive: true }).select('_id')
  if (!product) throw httpError(404, 'Product not found.')

  if (
    !request.customer.wishlist.some((productId) =>
      productId.equals(product._id),
    )
  ) {
    request.customer.wishlist.push(product._id)
    await request.customer.save()
  }

  response.json({
    success: true,
    data: {
      slugs: await getWishlistSlugs(request.customer._id),
    },
  })
}

export async function removeCustomerWishlistItem(request, response) {
  const slug = validateProductSlug(request.params.slug)
  const product = await Product.findOne({ slug }).select('_id')
  if (!product) throw httpError(404, 'Product not found.')

  request.customer.wishlist.pull(product._id)
  await request.customer.save()

  response.json({
    success: true,
    data: {
      slugs: await getWishlistSlugs(request.customer._id),
    },
  })
}

async function getWishlistSlugs(customerId) {
  const customer = await User.findById(customerId)
    .select('wishlist')
    .populate({ path: 'wishlist', select: 'slug' })
    .lean()
  return (customer?.wishlist ?? [])
    .filter(Boolean)
    .map((product) => product.slug)
}
