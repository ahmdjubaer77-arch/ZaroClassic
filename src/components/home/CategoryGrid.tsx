import { ArrowRight, MoreHorizontal } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { StorefrontCategory } from '../../lib/storefrontApi'
import { homepageHeroImage } from '../../data/homepage'
import { CategoryCard } from './CategoryCard'

type CategoryGridProps = {
  categories: StorefrontCategory[]
}

export function CategoryGrid({ categories }: CategoryGridProps) {
  const featuredCategories = categories.slice(0, 3)
  const compactCategories = categories.slice(3)

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:hidden">
        {categories.map((category) => (
          <CategoryCard category={category} featured={false} key={category.slug} mobile />
        ))}
        <Link
          aria-label="Explore all categories"
          className="category-card group relative isolate block aspect-[1.55/1] min-w-0 overflow-hidden rounded-[1.35rem] bg-obsidian text-ivory"
          to="/shop"
        >
          <img
            alt=""
            className="size-full object-cover opacity-35 transition-transform duration-700 ease-out group-hover:scale-[1.045]"
            loading="lazy"
            src={homepageHeroImage}
          />
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-obsidian/95 via-obsidian/40 to-obsidian/10"
          />
          <div className="absolute inset-x-3 bottom-3 flex min-w-0 items-center justify-between gap-2 min-[390px]:inset-x-4 min-[390px]:bottom-4 sm:inset-x-5 sm:bottom-5 sm:gap-3">
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              <MoreHorizontal aria-hidden="true" className="size-[1.35rem] shrink-0 sm:size-8" />
              <span className="min-w-0">
                <span className="block truncate font-display text-[0.72rem] font-medium leading-tight min-[390px]:text-sm sm:text-xl">
                  More
                </span>
                <span className="mt-1 block truncate text-[0.57rem] text-ivory/75 min-[390px]:text-[0.65rem] sm:text-base">
                  Explore all categories
                </span>
              </span>
            </div>
            <span className="category-arrow-button inline-flex size-8 shrink-0 items-center justify-center rounded-full min-[390px]:size-9 sm:size-10">
              <ArrowRight aria-hidden="true" size={16} />
            </span>
          </div>
        </Link>
      </div>

      <div className="hidden space-y-3 sm:space-y-4 lg:block lg:space-y-5">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 lg:gap-5">
          {featuredCategories.map((category) => (
            <CategoryCard category={category} featured key={category.slug} />
          ))}
        </div>
        {compactCategories.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
            {compactCategories.map((category) => (
              <CategoryCard category={category} featured={false} key={category.slug} />
            ))}
          </div>
        )}
      </div>
    </>
  )
}
