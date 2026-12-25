import type { StorefrontCategory } from '../../lib/storefrontApi'
import { PageContainer } from '../layout/PageContainer'
import { CategoryGrid } from './CategoryGrid'
import { SectionHeading } from './SectionHeading'

export function CategorySection({
  categories,
  isLoading,
  error,
}: {
  categories: StorefrontCategory[]
  isLoading: boolean
  error: string
}) {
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
        {categories.length ? (
          <CategoryGrid categories={categories} />
        ) : (
          <p aria-live="polite" className="py-12 text-center text-sm text-ink-muted" role={error ? 'alert' : undefined}>
            {isLoading ? 'Loading categories…' : error || 'No categories available yet.'}
          </p>
        )}
      </PageContainer>
    </section>
  )
}
