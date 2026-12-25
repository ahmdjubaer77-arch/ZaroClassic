import { Link, useParams } from 'react-router-dom'
import { ProductGrid } from '../components/products/ProductGrid'
import { PageContainer } from '../components/layout/PageContainer'
import { useStoreCatalog } from '../context/useStoreCatalog'
import { NotFoundPage } from './NotFoundPage'

export function CategoryPage() {
  const { slug } = useParams()
  const { products, categories, isLoading, error, refresh } = useStoreCatalog()
  const category = categories.find((item) => item.slug === slug)

  if (isLoading) {
    return (
      <PageContainer className="py-20 text-center text-sm text-ink-muted">
        Loading category…
      </PageContainer>
    )
  }

  if (error) {
    return (
      <PageContainer className="py-20 text-center">
        <p className="text-sm text-red-800" role="alert">{error}</p>
        <button
          className="mt-4 text-xs font-semibold underline underline-offset-4"
          onClick={() => void refresh()}
          type="button"
        >
          Try again
        </button>
      </PageContainer>
    )
  }

  if (!category) return <NotFoundPage />

  const categoryProducts = products.filter(
    (product) => product.categorySlug === category.slug,
  )

  return (
    <>
      <section className="shop-hero relative isolate -mt-28 pt-32 sm:-mt-[7.25rem] sm:pt-[8.75rem]">
        <PageContainer className="relative z-10 pb-5 pt-0">
          <nav
            aria-label="Breadcrumb"
            className="mb-3 flex items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-obsidian/65"
          >
            <Link to="/">ZaroClassic</Link>
            <span aria-hidden="true">/</span>
            <Link to="/shop">Shop</Link>
            <span aria-hidden="true">/</span>
            <span className="text-obsidian">{category.name}</span>
          </nav>
          <h1 className="font-display text-5xl font-normal leading-none tracking-[-0.045em] sm:text-6xl">
            {category.name}
          </h1>
          {category.description && (
            <p className="mt-3 max-w-xl text-sm leading-6 text-obsidian/70 sm:text-base">
              {category.description}
            </p>
          )}
        </PageContainer>
      </section>
      <PageContainer className="pb-16 pt-7 sm:pb-20 sm:pt-9">
        <p aria-live="polite" className="mb-5 text-xs font-semibold">
          {categoryProducts.length}{' '}
          {categoryProducts.length === 1 ? 'Product' : 'Products'}
        </p>
        <ProductGrid products={categoryProducts} />
      </PageContainer>
    </>
  )
}
