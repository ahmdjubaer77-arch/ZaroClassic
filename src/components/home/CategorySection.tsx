import { categories } from '../../data/homepage'
import { PageContainer } from '../layout/PageContainer'
import { CategoryGrid } from './CategoryGrid'
import { SectionHeading } from './SectionHeading'

export function CategorySection() {
  return (
    <section
      aria-labelledby="category-title"
      className="scroll-mt-28 scroll-reveal py-12 sm:py-16 lg:py-20"
      id="categories"
    >
      <PageContainer>
        <SectionHeading
          actionLabel="All Categories"
          actionTo="/shop"
          eyebrow="The wardrobe"
          titleId="category-title"
          title="Shop by Category"
        />
        <CategoryGrid categories={categories} />
      </PageContainer>
    </section>
  )
}
