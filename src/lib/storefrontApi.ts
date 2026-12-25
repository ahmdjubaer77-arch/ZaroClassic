import { formatPrice } from './formatPrice'
import { apiBaseUrl } from './env'

export type StorefrontCategory = {
  _id: string
  name: string
  slug: string
  description: string
  image?: string
  isFeatured: boolean
  sortOrder: number
}

export type StorefrontVariant = {
  sku: string
  color: { name: string; hex?: string }
  size: string
  stock: number
}

export type StorefrontProduct = {
  _id: string
  name: string
  slug: string
  description: string
  category: string
  categorySlug: string
  price: string
  priceValue: number
  regularPriceValue: number
  label?: string
  image: string
  imageAlt: string
  images: Array<{ src: string; alt: string }>
  variants: StorefrontVariant[]
  sizes: string[]
  swatches: Array<{ name: string; color: string }>
  stockByVariant: Record<string, number>
  createdAt: string
  isFeatured: boolean
}

type ProductRecord = {
  _id: string
  name: string
  slug: string
  description: string
  category: { name: string; slug: string } | null
  price: number
  discountPrice: number | null
  images: string[]
  variants: StorefrontVariant[]
  isFeatured: boolean
  createdAt: string
}

type ApiEnvelope<T> = {
  success: boolean
  data?: T
  meta?: { pages: number }
  error?: { message?: string }
}

const apiRoot = apiBaseUrl.replace(/\/api\/v1\/?$/, '/api').replace(/\/$/, '')

async function requestData<T>(path: string) {
  const response = await fetch(`${apiRoot}${path}`, { credentials: 'include' })
  const result = (await response.json()) as ApiEnvelope<T>
  if (!response.ok || !result.success || result.data === undefined) {
    throw new Error(
      result.error?.message || 'The store catalog could not be loaded.',
    )
  }
  return result
}

async function fetchAllProducts() {
  const firstPage = await requestData<ProductRecord[]>(
    '/products?page=1&limit=100',
  )
  if (!Array.isArray(firstPage.data) || !firstPage.meta?.pages) {
    throw new Error('The store API returned an invalid product list.')
  }

  const remainingPages = await Promise.all(
    Array.from({ length: firstPage.meta.pages - 1 }, (_, index) =>
      requestData<ProductRecord[]>(
        `/products?page=${index + 2}&limit=100`,
      ),
    ),
  )
  return [
    ...firstPage.data,
    ...remainingPages.flatMap((page) => {
      if (!Array.isArray(page.data)) {
        throw new Error('The store API returned an invalid product list.')
      }
      return page.data
    }),
  ]
}

function normalizeProduct(product: ProductRecord): StorefrontProduct {
  if (!product.category || !product.images?.length || !product.variants?.length) {
    throw new Error(`Product "${product.name}" is missing catalog information.`)
  }

  const images = product.images.map((src, index) => ({
    src,
    alt: `${product.name}, product image ${index + 1}`,
  }))
  const swatches = new Map<string, { name: string; color: string }>()
  const sizes = new Set<string>()
  const stockByVariant: Record<string, number> = {}

  for (const variant of product.variants) {
    const colorName = variant.color.name
    const variantKey = `${colorName}|${variant.size}`
    sizes.add(variant.size)
    stockByVariant[variantKey] =
      (stockByVariant[variantKey] ?? 0) + variant.stock
    if (!swatches.has(colorName)) {
      swatches.set(colorName, {
        name: colorName,
        color: variant.color.hex ?? '#b8b8b3',
      })
    }
  }

  const priceValue =
    product.discountPrice != null &&
    product.discountPrice >= 0 &&
    product.discountPrice < product.price
      ? product.discountPrice
      : product.price

  return {
    _id: product._id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    category: product.category.name,
    categorySlug: product.category.slug,
    price: formatPrice(priceValue),
    priceValue,
    regularPriceValue: product.price,
    label: product.isFeatured ? 'Featured' : undefined,
    image: images[0].src,
    imageAlt: images[0].alt,
    images,
    variants: product.variants,
    sizes: Array.from(sizes),
    swatches: Array.from(swatches.values()),
    stockByVariant,
    createdAt: product.createdAt,
    isFeatured: product.isFeatured,
  }
}

export async function getStoreCatalog() {
  const [productRecords, categoryResult] = await Promise.all([
    fetchAllProducts(),
    requestData<StorefrontCategory[]>('/categories'),
  ])
  if (!Array.isArray(categoryResult.data)) {
    throw new Error('The store API returned an invalid category list.')
  }

  return {
    products: productRecords.map(normalizeProduct),
    categories: categoryResult.data,
  }
}
