import type { ShopProduct } from './shop'
import { shopProducts } from './shop'

export type ProductImage = {
  src: string
  alt: string
}

export type ProductDetail = ShopProduct & {
  originalPriceValue: number
  description: string
  material: string
  fit: string
  rating?: number
  reviewCount?: number
  gallery: ProductImage[]
  stockByVariant: Record<string, number>
}

const originalPrices: Record<string, number> = {
  'essential-heavyweight-t-shirt': 1890,
  'classic-polo-shirt-ivory': 2190,
  'utility-overshirt-olive': 3190,
  'everyday-oxford-shirt': 2790,
  'tailored-chino-trouser-sand': 3490,
  'leather-jacket-black': 6990,
  'signature-crew-t-shirt': 1690,
  'minimal-everyday-watch': 4290,
}

const descriptions: Record<string, string> = {
  'essential-heavyweight-t-shirt':
    'A substantial, soft-hand cotton tee with a clean shape that holds its place in your everyday rotation.',
  'classic-polo-shirt-ivory':
    'A refined take on the everyday polo, finished with a neat collar and an easy, considered fit.',
  'utility-overshirt-olive':
    'A versatile midweight layer with a considered utility feel, made to move effortlessly through the week.',
  'everyday-oxford-shirt':
    'A dependable Oxford with a crisp hand feel and a relaxed profile that works from morning to evening.',
  'tailored-chino-trouser-sand':
    'A clean, versatile chino with a comfortable straight fit and an easy-to-style neutral finish.',
  'leather-jacket-black':
    'A timeless outer layer with a confident silhouette, designed to bring character to everyday dressing.',
  'signature-crew-t-shirt':
    'A dependable crew-neck essential with a clean neckline, soft cotton feel, and an easy regular fit.',
  'minimal-everyday-watch':
    'A pared-back everyday watch with a clean dial and quiet detailing that pairs with everything.',
}

const materialsByCategory: Record<string, string> = {
  'T-Shirts': '100% cotton',
  'Polo Shirts': 'Cotton pique',
  Shirts: 'Cotton blend',
  'Jeans & Trousers': 'Cotton twill',
  Jackets: 'Premium faux leather',
  Accessories: 'Stainless steel',
}

const fitsByCategory: Record<string, string> = {
  'T-Shirts': 'Regular fit',
  'Polo Shirts': 'Regular fit',
  Shirts: 'Relaxed regular fit',
  'Jeans & Trousers': 'Straight fit',
  Jackets: 'Regular fit',
  Accessories: 'Adjustable strap',
}

const reviewsByProduct: Record<
  string,
  { rating: number; reviewCount: number }
> = {
  'utility-overshirt-olive': { rating: 4.8, reviewCount: 128 },
}

const galleryPhotosByCategory: Record<string, string[]> = {
  'T-Shirts': [
    'photo-1618354691373-d851c5c3a990',
    'photo-1521572163474-6864f9cf17ab',
    'photo-1618354691229-88d47f285158',
    'photo-1618354691438-25bc04584c23',
  ],
  'Polo Shirts': [
    'photo-1618354691438-25bc04584c23',
    'photo-1627225924765-552d49cf47ad',
    'photo-1598033129183-c4f50c736f10',
    'photo-1618354691229-88d47f285158',
  ],
  Shirts: [
    'photo-1618354691229-88d47f285158',
    'photo-1598033129183-c4f50c736f10',
    'photo-1618354691438-25bc04584c23',
    'photo-1521572163474-6864f9cf17ab',
  ],
  'Jeans & Trousers': [
    'photo-1473966968600-fa801b869a1a',
    'photo-1598033129183-c4f50c736f10',
    'photo-1618354691229-88d47f285158',
    'photo-1521572163474-6864f9cf17ab',
  ],
  Jackets: [
    'photo-1551028719-00167b16eac5',
    'photo-1591047139829-d91aecb6caea',
    'photo-1618354691229-88d47f285158',
    'photo-1473966968600-fa801b869a1a',
  ],
  Accessories: [
    'photo-1523275335684-37898b6baf30',
    'photo-1524805444758-089113d48a6d',
    'photo-1508685096489-7aacd43bd3b1',
    'photo-1523170335258-f5ed11844a49',
  ],
}

const soldOutVariants: Record<string, string[]> = {
  'essential-heavyweight-t-shirt': ['Black|M'],
  'leather-jacket-black': ['Black|M'],
}

function imageUrl(photoId: string) {
  return `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=1400&q=85`
}

function createStockByVariant(product: ShopProduct) {
  const stock: Record<string, number> = {}
  const colors = product.swatches?.map((swatch) => swatch.name) ?? ['Standard']
  const soldOut = soldOutVariants[product.slug] ?? []

  for (const color of colors) {
    for (const size of product.sizes) {
      const variant = `${color}|${size}`
      stock[variant] = soldOut.includes(variant) ? 0 : 8
    }
  }

  return stock
}

export const productDetails: ProductDetail[] = shopProducts.map((product) => {
  const originalPriceValue = originalPrices[product.slug]
  const description = descriptions[product.slug]
  const material = materialsByCategory[product.category]
  const fit = fitsByCategory[product.category]
  const galleryPhotos = galleryPhotosByCategory[product.category]
  const reviews = reviewsByProduct[product.slug]

  if (
    !originalPriceValue ||
    !description ||
    !material ||
    !fit ||
    !galleryPhotos
  ) {
    throw new Error(`Missing product detail content for "${product.slug}".`)
  }

  const gallery = [
    { src: product.image, alt: product.imageAlt },
    ...galleryPhotos
      .filter((photoId) => !product.image.includes(photoId))
      .map((photoId, index) => ({
        src: imageUrl(photoId),
        alt: `${product.name}, alternate product view ${index + 2}`,
      })),
  ].slice(0, 4)

  return {
    ...product,
    originalPriceValue,
    description,
    material,
    fit,
    ...reviews,
    gallery,
    stockByVariant: createStockByVariant(product),
  }
})
