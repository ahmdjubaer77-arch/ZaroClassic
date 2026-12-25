import {
  ArrowRight,
  Briefcase,
  Layers,
  Shirt,
  type LucideIcon,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { homepageHeroImage } from '../../data/homepage'
import type { StorefrontCategory } from '../../lib/storefrontApi'

type CategoryCardProps = {
  category: StorefrontCategory
  featured?: boolean
  mobile?: boolean
}

const categoryIcons: Record<string, LucideIcon> = {
  accessories: Briefcase,
  essentials: Layers,
  'jeans-trousers': Shirt,
  jackets: Shirt,
  'polo-shirts': Shirt,
  shirts: Shirt,
  't-shirts': Shirt,
}

export function CategoryCard({
  category,
  featured = true,
  mobile = false,
}: CategoryCardProps) {
  const Icon = categoryIcons[category.slug] ?? Shirt

  return (
    <Link
      aria-label={`Shop ${category.name}`}
      className={`category-card group relative isolate block min-w-0 overflow-hidden bg-[#e9ddce] ${
        mobile
          ? 'aspect-[1.55/1] rounded-[1.35rem]'
          : featured
          ? 'aspect-[1.05/1] rounded-[1.6rem] lg:aspect-[1.13/1]'
          : 'aspect-[1.55/1] rounded-[1.35rem]'
      }`}
      to={`/category/${category.slug}`}
    >
      <img
        alt={`${category.name} collection`}
        className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
        loading="lazy"
        src={category.image || homepageHeroImage}
      />
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-obsidian/15 to-transparent opacity-90 transition-opacity duration-500 group-hover:opacity-100"
      />
      <div
        className={`absolute inset-x-4 bottom-4 flex min-w-0 items-center justify-between gap-3 sm:inset-x-5 sm:bottom-5 ${
          mobile
            ? 'inset-x-3 bottom-3 gap-2 min-[390px]:inset-x-4 min-[390px]:bottom-4 sm:inset-x-5 sm:bottom-5 sm:gap-3'
            : featured
              ? ''
              : 'sm:inset-x-4 sm:bottom-4'
        }`}
      >
        <div
          className={`flex min-w-0 items-center ${
            mobile ? 'gap-2 sm:gap-3' : featured ? 'gap-3' : 'gap-2.5'
          }`}
        >
          <Icon
            aria-hidden="true"
            className={`shrink-0 text-ivory ${mobile ? 'size-[1.35rem] sm:size-8' : ''}`}
            size={featured ? 27 : 23}
            strokeWidth={1.45}
          />
          <div className="min-w-0">
            <h3
              className={`truncate font-display font-medium leading-tight tracking-[-0.02em] text-ivory ${
                mobile
                  ? 'text-[0.72rem] min-[390px]:text-sm sm:text-xl'
                  : featured
                    ? 'text-lg sm:text-xl'
                    : 'text-sm sm:text-base'
              }`}
            >
              {category.name}
            </h3>
            <p
              className={`mt-1 truncate text-ivory/75 ${
                mobile
                  ? 'text-[0.57rem] min-[390px]:text-[0.65rem] sm:text-base'
                  : featured
                    ? 'text-xs sm:text-[0.8rem]'
                    : 'text-[0.62rem] sm:text-xs'
              }`}
            >
              {category.description || 'Explore the collection'}
            </p>
          </div>
        </div>
        <span
          aria-hidden="true"
          className={`category-arrow-button inline-flex shrink-0 items-center justify-center rounded-full ${
            mobile
              ? 'size-8 min-[390px]:size-9 sm:size-10'
              : featured
                ? 'size-10'
                : 'size-8'
          }`}
        >
          <ArrowRight
            className="transition-transform duration-300 group-hover:translate-x-0.5"
            size={mobile ? 16 : featured ? 18 : 15}
            strokeWidth={1.7}
          />
        </span>
      </div>
    </Link>
  )
}
