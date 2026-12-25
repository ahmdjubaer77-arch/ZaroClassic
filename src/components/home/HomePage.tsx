import { useStoreCatalog } from '../../context/useStoreCatalog'
import { BrandPhilosophySection } from './BrandPhilosophySection'
import { CampaignSection } from './CampaignSection'
import { CategorySection } from './CategorySection'
import { HeroSection } from './HeroSection'
import { NewsletterSection } from './NewsletterSection'
import { ProductGridSection } from './ProductGridSection'

export function HomePage() {
  const { products, categories, isLoading, error } = useStoreCatalog()
  const newArrivals = [...products].sort((left, right) =>
    right.createdAt.localeCompare(left.createdAt),
  )
  const featuredProducts = products.filter((product) => product.isFeatured)
  const categoryFilters = ['All', ...categories.map((category) => category.name)]

  return (
    <>
      <HeroSection />
      <CategorySection
        categories={categories}
        error={error}
        isLoading={isLoading}
      />
      <ProductGridSection
        eyebrow="Just arrived"
        error={error}
        filters={categoryFilters}
        id="new-arrivals"
        products={newArrivals}
        title="New arrivals"
        isLoading={isLoading}
      />
      <CampaignSection />
      {featuredProducts.length > 0 && (
        <ProductGridSection
          description="Products selected by the ZaroClassic team."
          eyebrow="Featured collection"
          filters={categoryFilters}
          id="featured-products"
          products={featuredProducts}
          title="Featured products"
        />
      )}
      <BrandPhilosophySection />
      <NewsletterSection />
    </>
  )
}
