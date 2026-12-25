import { bestSellers, newArrivals } from '../../data/homepage'
import { BrandPhilosophySection } from './BrandPhilosophySection'
import { CampaignSection } from './CampaignSection'
import { CategorySection } from './CategorySection'
import { HeroSection } from './HeroSection'
import { NewsletterSection } from './NewsletterSection'
import { ProductGridSection } from './ProductGridSection'

export function HomePage() {
  return (
    <>
      <HeroSection />
      <CategorySection />
      <ProductGridSection
        eyebrow="Just arrived"
        filters={[
          'All',
          'T-Shirts',
          'Polo Shirts',
          'Shirts',
          'Jeans & Trousers',
          'Jackets',
        ]}
        id="new-arrivals"
        products={newArrivals}
        title="New arrivals"
      />
      <CampaignSection />
      <ProductGridSection
        eyebrow="Customer favourites"
        description="The pieces our customers come back to, season after season."
        filters={[
          'All',
          'T-Shirts',
          'Polo Shirts',
          'Jeans & Trousers',
          'Jackets',
          'Accessories',
        ]}
        id="best-sellers"
        products={bestSellers}
        title="Best sellers"
      />
      <BrandPhilosophySection />
      <NewsletterSection />
    </>
  )
}
