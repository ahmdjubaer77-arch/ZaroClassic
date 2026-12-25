import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { StorefrontProduct } from '../../lib/storefrontApi'
import { ProductCard } from '../products/ProductCard'
import { PageContainer } from '../layout/PageContainer'
import { Eyebrow, SectionTitle } from '../ui'

type ProductGridSectionProps = {
  id: string
  eyebrow: string
  title: string
  products: StorefrontProduct[]
  filters?: string[]
  description?: string
  isLoading?: boolean
  error?: string
}

function getSlideStep(element: HTMLDivElement) {
  const firstCard = element.querySelector<HTMLElement>('[data-product-slide]')

  if (!firstCard) return 0

  const gap = Number.parseFloat(window.getComputedStyle(element).columnGap) || 0
  return firstCard.getBoundingClientRect().width + gap
}

export function ProductGridSection({
  id,
  eyebrow,
  title,
  products,
  filters,
  description,
  isLoading = false,
  error = '',
}: ProductGridSectionProps) {
  const [activeFilter, setActiveFilter] = useState('All')
  const [activeSlide, setActiveSlide] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const carouselRef = useRef<HTMLDivElement>(null)
  const visibleProducts =
    !filters || activeFilter === 'All'
      ? products
      : products.filter((product) =>
          product.category.toLowerCase() === activeFilter.toLowerCase(),
        )
  const carouselProducts =
    filters && visibleProducts.length > 1
      ? [...visibleProducts, ...visibleProducts]
      : visibleProducts

  const slideByCard = useCallback(
    (direction: -1 | 1) => {
      const carousel = carouselRef.current

      if (!carousel) return

      const step = getSlideStep(carousel)
      const maxScroll = carousel.scrollWidth - carousel.clientWidth

      if (step <= 0 || maxScroll <= 0) return

      if (direction > 0) {
        if (carousel.scrollLeft + step >= maxScroll - 1) {
          carousel.scrollBy({ left: step, behavior: 'smooth' })
          window.setTimeout(() => {
            if (carousel.scrollLeft >= maxScroll - 1) {
              carousel.scrollLeft = 0
            }
          }, 500)
        } else {
          carousel.scrollBy({ left: step, behavior: 'smooth' })
        }
        return
      }

      if (carousel.scrollLeft <= 1) {
        carousel.scrollLeft = maxScroll
        window.requestAnimationFrame(() => {
          carousel.scrollBy({ left: -step, behavior: 'smooth' })
        })
      } else {
        carousel.scrollBy({ left: -step, behavior: 'smooth' })
      }
    },
    [],
  )

  function handleFilterChange(filter: string) {
    setActiveFilter(filter)
    setActiveSlide(0)

    const carousel = carouselRef.current
    if (carousel) carousel.scrollLeft = 0
  }

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    if (
      !filters ||
      visibleProducts.length < 2 ||
      isPaused ||
      prefersReducedMotion
    ) {
      return
    }

    const intervalId = window.setInterval(() => slideByCard(1), 4500)
    return () => window.clearInterval(intervalId)
  }, [filters, isPaused, slideByCard, visibleProducts.length])

  function updateActiveSlide(element: HTMLDivElement) {
    if (visibleProducts.length < 2) {
      setActiveSlide(0)
      return
    }

    const step = getSlideStep(element)
    if (step <= 0) return

    setActiveSlide(
      Math.round(element.scrollLeft / step) % visibleProducts.length,
    )
  }

  function goToSlide(index: number) {
    const carousel = carouselRef.current

    if (!carousel) return

    const step = getSlideStep(carousel)
    carousel.scrollTo({ left: step * index, behavior: 'smooth' })
  }

  return (
    <section
      aria-labelledby={`${id}-title`}
      className="scroll-mt-28 scroll-reveal py-14 sm:py-16 lg:py-20"
      id={id}
    >
      <PageContainer>
        <div className="mb-7 flex flex-wrap items-end justify-between gap-5 sm:mb-9">
          <div className="max-w-2xl">
            <Eyebrow className="mb-2">{eyebrow}</Eyebrow>
            {!visibleProducts.length ? (
              <p
                aria-live="polite"
                className="border-y border-border py-16 text-center text-sm text-ink-muted"
                role={error ? 'alert' : undefined}
              >
                {isLoading
                  ? 'Loading products…'
                  : error || 'No products available yet.'}
              </p>
            ) : filters ? (
              <h2
                className="font-display text-4xl font-normal leading-tight tracking-[-0.04em] text-obsidian sm:text-5xl lg:text-6xl"
                id={`${id}-title`}
              >
                {title}
              </h2>
            ) : (
              <SectionTitle id={`${id}-title`}>{title}</SectionTitle>
            )}
            {filters && (
              <p className="mt-2 text-sm text-ink-muted sm:text-base">
                {description ?? 'The latest essentials, crafted for modern men.'}
              </p>
            )}
          </div>
          {filters ? (
            <div
              aria-label={`${title} filters`}
              className="glass-panel flex max-w-full items-center gap-1 overflow-x-auto rounded-full p-1.5 sm:gap-1.5"
              role="group"
            >
              {filters.map((filter) => (
                <button
                  aria-pressed={activeFilter === filter}
                  className={`shrink-0 rounded-full px-3.5 py-2.5 text-xs font-semibold transition-colors duration-200 sm:px-4 sm:text-sm ${
                    activeFilter === filter
                      ? 'glass-button glass-button-dark'
                      : 'text-obsidian hover:bg-white/65'
                  }`}
                  key={filter}
                  onClick={() => handleFilterChange(filter)}
                  type="button"
                >
                  {filter}
                </button>
              ))}
            </div>
          ) : (
            <Link
              className="group inline-flex items-center gap-1.5 pb-1 text-[0.6rem] font-semibold uppercase tracking-[0.1em] text-obsidian"
              to="/shop"
            >
              View all
              <ArrowRight
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-1"
                size={13}
              />
            </Link>
          )}
        </div>

        {filters ? (
          <>
            <div
              aria-label={title}
              aria-roledescription="carousel"
              className="product-carousel flex snap-x snap-mandatory gap-4 overflow-x-auto px-0.5 pb-2 md:gap-5 xl:gap-5"
              onBlurCapture={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                  setIsPaused(false)
                }
              }}
              onFocusCapture={() => setIsPaused(true)}
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
              onScroll={(event) => updateActiveSlide(event.currentTarget)}
              ref={carouselRef}
              role="region"
              tabIndex={0}
            >
              {carouselProducts.map((product, index) => (
                <div
                  className="min-w-0 shrink-0 snap-start basis-[82%] sm:basis-[calc((100%-1rem)/2)] md:basis-[calc((100%-2.5rem)/3)] xl:basis-[calc((100%-5rem)/5)]"
                  data-product-slide
                  key={`${product.slug}-${index}`}
                >
                  <ProductCard
                    badge={id === 'featured-products' ? 'Featured' : undefined}
                    product={product}
                    variant="editorial"
                  />
                </div>
              ))}
            </div>
            {visibleProducts.length > 1 && (
              <div className="mt-5 flex items-center justify-between gap-4">
                <div
                  aria-label={`${title} slides`}
                  className="flex flex-1 items-center justify-center gap-2"
                  role="group"
                >
                  {visibleProducts.map((product, index) => (
                    <button
                      aria-label={`Show slide ${index + 1}: ${product.name}`}
                      aria-pressed={activeSlide === index}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        activeSlide === index
                          ? 'w-7 bg-obsidian'
                          : 'w-2 bg-obsidian/25 hover:bg-obsidian/50'
                      }`}
                      key={product.slug}
                      onClick={() => goToSlide(index)}
                      type="button"
                    />
                  ))}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    aria-label={`Previous ${title}`}
                    className="glass-button glass-button-light inline-flex size-11 items-center justify-center rounded-full border border-border text-obsidian"
                    onClick={() => slideByCard(-1)}
                    type="button"
                  >
                    <ArrowLeft aria-hidden="true" size={17} />
                  </button>
                  <button
                    aria-label={`Next ${title}`}
                    className="glass-button glass-button-dark inline-flex size-11 items-center justify-center rounded-full"
                    onClick={() => slideByCard(1)}
                    type="button"
                  >
                    <ArrowRight aria-hidden="true" size={17} />
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="product-grid grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-10 xl:grid-cols-5 xl:gap-x-6">
            {visibleProducts.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        )}
      </PageContainer>
    </section>
  )
}
