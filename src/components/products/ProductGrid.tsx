import type { StorefrontProduct } from '../../lib/storefrontApi'
import { ProductCard } from './ProductCard'

type ProductGridProps = {
  products: StorefrontProduct[]
  viewMode?: 'grid' | 'list'
}

export function ProductGrid({ products, viewMode = 'grid' }: ProductGridProps) {
  if (products.length === 0) {
    return (
      <p className="border-y border-border py-16 text-center font-display text-2xl text-ink-muted">
        No pieces match your selection.
      </p>
    )
  }

  return (
    <div
      className={
        viewMode === 'grid'
          ? 'product-grid shop-product-grid grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-4 sm:gap-y-6'
          : 'product-grid flex flex-col gap-4'
      }
    >
      {products.map((product) => (
        <ProductCard
          key={product.slug}
          product={product}
          variant={viewMode === 'grid' ? 'shop' : 'list'}
        />
      ))}
    </div>
  )
}
