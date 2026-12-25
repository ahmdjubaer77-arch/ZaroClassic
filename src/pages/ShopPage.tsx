import { Grid2X2, List } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PageContainer } from '../components/layout/PageContainer'
import { ProductGrid } from '../components/products/ProductGrid'
import { ProductFilters } from '../components/shop/ProductFilters'
import { SortDropdown, type ProductSort } from '../components/shop/SortDropdown'
import { useStoreCatalog } from '../context/useStoreCatalog'

const PAGE_SIZE = 6
const SHOP_HERO_IMAGE =
  'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=2200&q=85'

export function ShopPage() {
  const {
    products,
    categories: storeCategories,
    isLoading,
    error,
    refresh,
  } = useStoreCatalog()
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') ?? ''
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [minPrice, setMinPrice] = useState(0)
  const [selectedMaxPrice, setSelectedMaxPrice] = useState<number | null>(null)
  const [selectedSizes, setSelectedSizes] = useState<string[]>([])
  const [selectedColors, setSelectedColors] = useState<string[]>([])
  const [sort, setSort] = useState<ProductSort>('newest')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const priceCeiling = Math.max(1, ...products.map((product) => product.priceValue))
  const maxPrice = Math.min(selectedMaxPrice ?? priceCeiling, priceCeiling)
  const categories = storeCategories.map((category) => ({
    name: category.name,
    count: products.filter((product) => product.categorySlug === category.slug).length,
  }))
  const sizes = Array.from(new Set(products.flatMap((product) => product.sizes)))
    .sort((left, right) => left.localeCompare(right, undefined, { numeric: true }))
  const colors = Array.from(
    new Map(products.flatMap((product) => product.swatches).map((swatch) => [
      swatch.name,
      swatch,
    ])).values(),
  )

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    return products
      .filter((product) => {
        const matchesQuery =
          !normalizedQuery ||
          `${product.name} ${product.category} ${product.description}`
            .toLowerCase()
            .includes(normalizedQuery)
        const matchesCategory =
          selectedCategories.length === 0 ||
          selectedCategories.includes(product.category)
        const matchesPrice =
          product.priceValue >= minPrice && product.priceValue <= maxPrice
        const matchesSize =
          selectedSizes.length === 0 ||
          selectedSizes.some((size) => product.sizes.includes(size))
        const matchesColor =
          selectedColors.length === 0 ||
          (product.swatches?.some((swatch) =>
            selectedColors.includes(swatch.name),
          ) ??
            false)

        return (
          matchesQuery &&
          matchesCategory &&
          matchesPrice &&
          matchesSize &&
          matchesColor
        )
      })
      .sort((left, right) => {
        if (sort === 'price-asc') return left.priceValue - right.priceValue
        if (sort === 'price-desc') return right.priceValue - left.priceValue
        return right.createdAt.localeCompare(left.createdAt)
      })
  }, [
    maxPrice,
    minPrice,
    products,
    query,
    selectedCategories,
    selectedColors,
    selectedSizes,
    sort,
  ])

  const hasActiveFilters =
    query.trim() !== '' ||
    selectedCategories.length > 0 ||
    selectedSizes.length > 0 ||
    selectedColors.length > 0 ||
    minPrice > 0 ||
    maxPrice < priceCeiling

  function resetFilters() {
    setSearchParams({})
    setSelectedCategories([])
    setMinPrice(0)
    setSelectedMaxPrice(null)
    setSelectedSizes([])
    setSelectedColors([])
    setVisibleCount(PAGE_SIZE)
  }

  function updateFilter<T>(
    setter: (value: T) => void,
    value: T,
  ) {
    setter(value)
    setVisibleCount(PAGE_SIZE)
  }

  const visibleProducts = filteredProducts.slice(0, visibleCount)

  return (
    <>
      <section
        className="shop-hero relative isolate -mt-28 pt-32 sm:-mt-[7.25rem] sm:pt-[8.75rem]"
        style={{ backgroundImage: `url("${SHOP_HERO_IMAGE}")` }}
      >
        <PageContainer className="relative z-10 pb-4 pt-0 sm:pb-5 lg:pb-6">
          <nav
            aria-label="Breadcrumb"
            className="mb-3 flex items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-obsidian/65"
          >
            <span>ZaroClassic</span>
            <span aria-hidden="true">/</span>
            <span className="text-obsidian">Shop</span>
          </nav>
          <h1 className="font-display text-5xl font-normal leading-none tracking-[-0.045em] sm:text-6xl lg:text-6xl">
            Shop All
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-obsidian/70 sm:text-base">
            Considered essentials, designed to be worn on repeat.
          </p>
        </PageContainer>
      </section>

      <PageContainer className="pb-16 pt-6 sm:pb-20 sm:pt-8">
        <div className="lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-5 xl:gap-6">
          <ProductFilters
            categories={categories}
            hasActiveFilters={hasActiveFilters}
            maxPrice={maxPrice}
            priceCeiling={priceCeiling}
            minPrice={minPrice}
            onCategoryToggle={(category) =>
              updateFilter(
                setSelectedCategories,
                selectedCategories.includes(category)
                  ? selectedCategories.filter((item) => item !== category)
                  : [...selectedCategories, category],
              )
            }
            onColorToggle={(color) =>
              updateFilter(
                setSelectedColors,
                selectedColors.includes(color)
                  ? selectedColors.filter((item) => item !== color)
                  : [...selectedColors, color],
              )
            }
            onMaxPriceChange={(price) => updateFilter(setSelectedMaxPrice, price)}
            onMinPriceChange={(price) => updateFilter(setMinPrice, price)}
            onReset={resetFilters}
            onSizeToggle={(size) =>
              updateFilter(
                setSelectedSizes,
                selectedSizes.includes(size)
                  ? selectedSizes.filter((item) => item !== size)
                  : [...selectedSizes, size],
              )
            }
            selectedCategories={selectedCategories}
            selectedColors={selectedColors}
            selectedSizes={selectedSizes}
            sizes={sizes}
            colors={colors}
          />

          <section aria-label="Shop products" className="mt-5 min-w-0 lg:mt-0">
            <div className="shop-toolbar mb-5 flex flex-wrap items-center justify-between gap-3 rounded-[1.35rem] border border-white/80 px-4 py-3 sm:px-5">
              <div className="flex min-w-0 flex-1 items-center gap-4">
                <p aria-live="polite" className="shrink-0 text-xs font-semibold text-obsidian">
                  {filteredProducts.length}{' '}
                  {filteredProducts.length === 1 ? 'Product' : 'Products'}
                </p>
              </div>
              <div className="ml-auto flex items-center gap-2">
                <div
                  aria-label="Product layout"
                  className="flex items-center gap-1"
                  role="group"
                >
                  <button
                    aria-label="Grid view"
                    aria-pressed={viewMode === 'grid'}
                    className={`glass-button inline-flex size-10 items-center justify-center rounded-full ${
                      viewMode === 'grid'
                        ? 'glass-button-dark'
                        : 'glass-button-light'
                    }`}
                    onClick={() => setViewMode('grid')}
                    type="button"
                  >
                    <Grid2X2 aria-hidden="true" size={16} />
                  </button>
                  <button
                    aria-label="List view"
                    aria-pressed={viewMode === 'list'}
                    className={`glass-button inline-flex size-10 items-center justify-center rounded-full ${
                      viewMode === 'list'
                        ? 'glass-button-dark'
                        : 'glass-button-light'
                    }`}
                    onClick={() => setViewMode('list')}
                    type="button"
                  >
                    <List aria-hidden="true" size={16} />
                  </button>
                </div>
                <span
                  aria-hidden="true"
                  className="mx-1 hidden h-6 w-px bg-obsidian/15 sm:block"
                />
                <SortDropdown onChange={setSort} value={sort} />
              </div>
            </div>

            {isLoading ? (
              <p aria-live="polite" className="py-16 text-center text-sm text-ink-muted">
                Loading products…
              </p>
            ) : error ? (
              <div className="py-12 text-center">
                <p className="text-sm text-red-800" role="alert">{error}</p>
                <button
                  className="mt-4 text-xs font-semibold underline underline-offset-4"
                  onClick={() => void refresh()}
                  type="button"
                >
                  Try again
                </button>
              </div>
            ) : (
              <ProductGrid products={visibleProducts} viewMode={viewMode} />
            )}

            {visibleCount < filteredProducts.length && (
              <div className="mt-12 text-center">
                <p className="mb-4 text-xs text-ink-muted">
                  Showing {visibleProducts.length} of {filteredProducts.length}
                </p>
                <button
                  className="glass-button glass-button-light min-h-12 border-obsidian px-8 text-xs font-semibold uppercase tracking-[0.12em] transition-colors hover:bg-obsidian hover:text-ivory"
                  onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                  type="button"
                >
                  Load more
                </button>
              </div>
            )}
          </section>
        </div>
      </PageContainer>
    </>
  )
}
