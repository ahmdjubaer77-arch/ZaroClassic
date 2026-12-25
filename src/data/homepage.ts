const unsplash = (photoId: string, width = 900) =>
  `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=${width}&q=85`

export const homepageHeroImage =
  'https://images.pexels.com/photos/1043474/pexels-photo-1043474.jpeg?auto=compress&cs=tinysrgb&w=1800'

export type Category = {
  name: string
  slug: string
  image: string
  alt: string
  subtitle: string
  href?: string
}

export const categories: Category[] = [
  {
    name: 'T-Shirts',
    slug: 't-shirts',
    image: unsplash('photo-1521572163474-6864f9cf17ab'),
    alt: 'Essential cotton T-shirt',
    subtitle: 'Everyday essentials',
  },
  {
    name: 'Polo Shirts',
    slug: 'polo-shirts',
    image: unsplash('photo-1627225924765-552d49cf47ad'),
    alt: 'A refined polo shirt styled for everyday wear',
    subtitle: 'Smart & versatile',
  },
  {
    name: 'Shirts',
    slug: 'shirts',
    image: unsplash('photo-1598033129183-c4f50c736f10'),
    alt: 'A crisp button-down shirt',
    subtitle: 'Classic & formal',
  },
  {
    name: 'Jeans & Trousers',
    slug: 'jeans-trousers',
    image: unsplash('photo-1473966968600-fa801b869a1a'),
    alt: 'Classic trousers in a neutral tone',
    subtitle: 'Pants, chinos & more',
  },
  {
    name: 'Jackets',
    slug: 'jackets',
    image: unsplash('photo-1551028719-00167b16eac5'),
    alt: 'A timeless leather jacket',
    subtitle: 'Layer in style',
  },
  {
    name: 'Accessories',
    slug: 'accessories',
    image: unsplash('photo-1523275335684-37898b6baf30'),
    alt: 'A minimal everyday watch',
    subtitle: 'Bags, belts & more',
  },
  {
    name: 'Essentials',
    slug: 'essentials',
    image: unsplash('photo-1618354691373-d851c5c3a990'),
    alt: 'A black T-shirt from the everyday essentials collection',
    subtitle: 'Build your wardrobe',
    href: '/shop',
  },
]

export type HomeProduct = {
  name: string
  slug: string
  category: string
  price: string
  image: string
  imageAlt: string
  label?: string
  swatches?: Array<{ name: string; color: string }>
}

export const newArrivals: HomeProduct[] = [
  {
    name: 'Essential Heavyweight T-Shirt',
    slug: 'essential-heavyweight-t-shirt',
    category: 'T-Shirts',
    price: '৳1,490',
    image: unsplash('photo-1618354691373-d851c5c3a990'),
    imageAlt: 'Model wearing a heavyweight black T-shirt',
    label: 'New',
    swatches: [
      { name: 'Black', color: '#171717' },
      { name: 'Sand', color: '#cbb49a' },
      { name: 'Stone', color: '#a5a29b' },
    ],
  },
  {
    name: 'Classic Polo Shirt — Ivory',
    slug: 'classic-polo-shirt-ivory',
    category: 'Polo Shirts',
    price: '৳1,690',
    image: unsplash('photo-1618354691438-25bc04584c23'),
    imageAlt: 'Model wearing a light neutral polo shirt',
    label: 'New',
    swatches: [
      { name: 'Ivory', color: '#e9e1d5' },
      { name: 'Olive', color: '#44412c' },
      { name: 'Navy', color: '#172332' },
    ],
  },
  {
    name: 'Utility Overshirt — Olive',
    slug: 'utility-overshirt-olive',
    category: 'Shirts',
    price: '৳2,490',
    image: unsplash('photo-1618354691229-88d47f285158'),
    imageAlt: 'Olive overshirt styled as a modern layer',
    label: 'New',
    swatches: [
      { name: 'Olive', color: '#44412c' },
      { name: 'Black', color: '#171717' },
      { name: 'Sand', color: '#cbb49a' },
    ],
  },
  {
    name: 'Everyday Oxford Shirt',
    slug: 'everyday-oxford-shirt',
    category: 'Shirts',
    price: '৳2,190',
    image: unsplash('photo-1598033129183-c4f50c736f10'),
    imageAlt: 'A clean-cut Oxford shirt',
    label: 'New',
    swatches: [
      { name: 'Navy', color: '#172332' },
      { name: 'White', color: '#f5f2ec' },
      { name: 'Stone', color: '#a5a29b' },
    ],
  },
  {
    name: 'Tailored Chino Trouser — Sand',
    slug: 'tailored-chino-trouser-sand',
    category: 'Jeans & Trousers',
    price: '৳2,790',
    image: unsplash('photo-1473966968600-fa801b869a1a'),
    imageAlt: 'Model wearing tailored sand-colored trousers',
    label: 'New',
    swatches: [
      { name: 'Sand', color: '#cbb49a' },
      { name: 'Black', color: '#171717' },
      { name: 'Olive', color: '#44412c' },
    ],
  },
]

export const bestSellers: HomeProduct[] = [
  {
    name: 'Tailored Chino Trouser — Sand',
    slug: 'tailored-chino-trouser-sand',
    category: 'Jeans & Trousers',
    price: '৳2,790',
    image: unsplash('photo-1473966968600-fa801b869a1a'),
    imageAlt: 'Sand-colored tailored trousers',
    swatches: [
      { name: 'Sand', color: '#cbb49a' },
      { name: 'Black', color: '#171717' },
    ],
  },
  {
    name: 'Leather Jacket — Black',
    slug: 'leather-jacket-black',
    category: 'Jackets',
    price: '৳5,490',
    image: unsplash('photo-1551028719-00167b16eac5'),
    imageAlt: 'A black leather jacket',
    swatches: [
      { name: 'Black', color: '#171717' },
      { name: 'Brown', color: '#76533d' },
    ],
  },
  {
    name: 'Signature Crew T-Shirt',
    slug: 'signature-crew-t-shirt',
    category: 'T-Shirts',
    price: '৳1,290',
    image: unsplash('photo-1521572163474-6864f9cf17ab'),
    imageAlt: 'A classic everyday crew-neck T-shirt',
    swatches: [
      { name: 'Black', color: '#171717' },
      { name: 'White', color: '#f5f2ec' },
      { name: 'Sand', color: '#cbb49a' },
    ],
  },
  {
    name: 'Minimal Everyday Watch',
    slug: 'minimal-everyday-watch',
    category: 'Accessories',
    price: '৳3,290',
    image: unsplash('photo-1523275335684-37898b6baf30'),
    imageAlt: 'A minimal watch with a dark strap',
    swatches: [
      { name: 'Black', color: '#171717' },
      { name: 'Silver', color: '#b8b8b3' },
    ],
  },
  {
    name: 'Classic Polo Shirt — Ivory',
    slug: 'classic-polo-shirt-ivory',
    category: 'Polo Shirts',
    price: '৳1,690',
    image: unsplash('photo-1627225924765-552d49cf47ad'),
    imageAlt: 'A light-colored polo shirt',
    swatches: [
      { name: 'Ivory', color: '#e9e1d5' },
      { name: 'Olive', color: '#44412c' },
    ],
  },
]

export const campaignImage = unsplash('photo-1618354691373-d851c5c3a990', 1400)
