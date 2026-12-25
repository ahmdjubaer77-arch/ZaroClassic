import { bestSellers, newArrivals, type HomeProduct } from './homepage'

export type ShopProduct = HomeProduct & {
  priceValue: number
  releasedAt: string
  sizes: string[]
}

const releaseDates: Record<string, string> = {
  'essential-heavyweight-t-shirt': '2026-12-12',
  'classic-polo-shirt-ivory': '2026-12-10',
  'utility-overshirt-olive': '2026-12-08',
  'everyday-oxford-shirt': '2026-12-05',
  'tailored-chino-trouser-sand': '2026-12-02',
  'leather-jacket-black': '2026-11-24',
  'signature-crew-t-shirt': '2026-11-20',
  'minimal-everyday-watch': '2026-11-18',
}

const sizesByCategory: Record<string, string[]> = {
  'T-Shirts': ['S', 'M', 'L', 'XL', 'XXL'],
  'Polo Shirts': ['S', 'M', 'L', 'XL', 'XXL'],
  Shirts: ['S', 'M', 'L', 'XL', 'XXL'],
  'Jeans & Trousers': ['30', '32', '34', '36'],
  Jackets: ['M', 'L', 'XL'],
  Accessories: ['One size'],
}

const productsBySlug = new Map<string, HomeProduct>()

for (const product of newArrivals) {
  productsBySlug.set(product.slug, product)
}

for (const product of bestSellers) {
  if (!productsBySlug.has(product.slug)) {
    productsBySlug.set(product.slug, {
      ...product,
      label: product.label ?? 'Bestseller',
    })
  }
}

export const shopProducts: ShopProduct[] = Array.from(
  productsBySlug.values(),
  (product) => {
    const releasedAt = releaseDates[product.slug]
    const sizes = sizesByCategory[product.category]
    const priceValue = Number(product.price.replace(/[^\d]/g, ''))

    if (!releasedAt || !sizes || !Number.isFinite(priceValue) || priceValue <= 0) {
      throw new Error(`Missing shop metadata for product "${product.slug}".`)
    }

    return { ...product, priceValue, releasedAt, sizes }
  },
)
