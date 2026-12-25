import { ChevronDown, SlidersHorizontal } from 'lucide-react'

type ColorOption = {
  name: string
  color: string
}

type CategoryOption = {
  name: string
  count: number
}

export type ProductFiltersProps = {
  categories: CategoryOption[]
  selectedCategories: string[]
  onCategoryToggle: (category: string) => void
  minPrice: number
  maxPrice: number
  priceCeiling: number
  onMinPriceChange: (price: number) => void
  onMaxPriceChange: (price: number) => void
  sizes: string[]
  selectedSizes: string[]
  onSizeToggle: (size: string) => void
  colors: ColorOption[]
  selectedColors: string[]
  onColorToggle: (color: string) => void
  hasActiveFilters: boolean
  onReset: () => void
}

function FilterOptions(props: ProductFiltersProps) {
  const minPercent = (props.minPrice / props.priceCeiling) * 100
  const maxPercent = (props.maxPrice / props.priceCeiling) * 100

  return (
    <div className="space-y-4">
      <details className="filter-section group" open>
        <summary className="filter-section-title min-h-11">
          Category
          <ChevronDown aria-hidden="true" className="transition-transform group-open:rotate-180" size={15} />
        </summary>
        <fieldset className="space-y-1.5 pt-3">
          <legend className="sr-only">Category</legend>
          {props.categories.map(({ name, count }) => (
            <label
              className="flex cursor-pointer items-center justify-between gap-3 rounded-lg px-1 py-1 text-[0.8rem] transition-colors hover:bg-obsidian/[0.035]"
              key={name}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <input
                  checked={props.selectedCategories.includes(name)}
                  className="size-[1.05rem] rounded accent-obsidian"
                  onChange={() => props.onCategoryToggle(name)}
                  type="checkbox"
                />
                <span className="truncate">{name}</span>
              </span>
              <span className="min-w-8 rounded-full bg-obsidian/[0.055] px-2 py-0.5 text-center text-[0.65rem] text-ink-muted">
                {count}
              </span>
            </label>
          ))}
        </fieldset>
      </details>

      <details className="filter-section group" open>
        <summary className="filter-section-title min-h-11">
          Price Range
          <ChevronDown aria-hidden="true" className="transition-transform group-open:rotate-180" size={15} />
        </summary>
        <fieldset className="pt-3">
          <legend className="sr-only">Price range</legend>
          <div className="price-range-track relative mx-2 h-7">
            <span
              aria-hidden="true"
              className="price-range-selected absolute top-1/2 h-1 -translate-y-1/2 rounded-full"
              style={{
                left: `${minPercent}%`,
                width: `${Math.max(0, maxPercent - minPercent)}%`,
              }}
            />
            <input
              aria-label="Minimum price"
              className="price-range-input absolute inset-0"
              max={props.priceCeiling}
              min={0}
              onChange={(event) =>
                props.onMinPriceChange(
                  Math.min(Number(event.currentTarget.value), props.maxPrice),
                )
              }
              step={100}
              type="range"
              value={props.minPrice}
            />
            <input
              aria-label="Maximum price"
              className="price-range-input absolute inset-0"
              max={props.priceCeiling}
              min={0}
              onChange={(event) =>
                props.onMaxPriceChange(
                  Math.max(Number(event.currentTarget.value), props.minPrice),
                )
              }
              step={100}
              type="range"
              value={props.maxPrice}
            />
          </div>
          <p className="mt-1 flex justify-between text-[0.72rem] font-medium text-ink-muted">
            <span>৳{props.minPrice.toLocaleString('en-US')}</span>
            <span>৳{props.maxPrice.toLocaleString('en-US')}</span>
          </p>
        </fieldset>
      </details>

      <details className="filter-section group" open>
        <summary className="filter-section-title min-h-11">
          Size
          <ChevronDown aria-hidden="true" className="transition-transform group-open:rotate-180" size={15} />
        </summary>
        <fieldset className="flex flex-wrap gap-2 pt-3">
          <legend className="sr-only">Size</legend>
          {props.sizes.map((size) => (
            <label className="cursor-pointer" key={size}>
              <input
                checked={props.selectedSizes.includes(size)}
                className="peer sr-only"
                onChange={() => props.onSizeToggle(size)}
                type="checkbox"
              />
              <span className="glass-chip inline-flex min-h-8 min-w-9 items-center justify-center rounded-full border px-3 text-[0.7rem] peer-checked:border-obsidian peer-checked:bg-obsidian peer-checked:text-ivory peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-sand">
                {size}
              </span>
            </label>
          ))}
        </fieldset>
      </details>

      <details className="filter-section group" open>
        <summary className="filter-section-title min-h-11">
          Color
          <ChevronDown aria-hidden="true" className="transition-transform group-open:rotate-180" size={15} />
        </summary>
        <fieldset className="flex flex-wrap gap-2.5 pt-3">
          <legend className="sr-only">Color</legend>
          {props.colors.map((color) => (
            <label className="cursor-pointer" key={color.name}>
              <input
                aria-label={color.name}
                checked={props.selectedColors.includes(color.name)}
                className="peer sr-only"
                onChange={() => props.onColorToggle(color.name)}
                type="checkbox"
              />
              <span
                className="glass-chip block size-7 rounded-full border border-obsidian/20 p-0.5 ring-offset-2 peer-checked:ring-1 peer-checked:ring-obsidian peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-sand"
                title={color.name}
              >
                <span
                  aria-hidden="true"
                  className="block size-full rounded-full border border-obsidian/10"
                  style={{ backgroundColor: color.color }}
                />
              </span>
            </label>
          ))}
        </fieldset>
      </details>
    </div>
  )
}

export function ProductFilters(props: ProductFiltersProps) {
  return (
    <aside
      aria-label="Product filters"
      className="filter-panel h-fit rounded-[1.4rem] border border-white/80 p-4 sm:p-5"
    >
      <details className="group lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between text-[0.75rem] font-semibold">
          <span className="inline-flex items-center gap-2">
            <SlidersHorizontal aria-hidden="true" size={16} />
            Filter &amp; Refine
          </span>
          <ChevronDown
            aria-hidden="true"
            className="transition-transform group-open:rotate-180"
            size={16}
          />
        </summary>
        <div className="pt-5">
          <FilterOptions {...props} />
          {props.hasActiveFilters && (
            <button
              className="mt-5 text-xs font-semibold underline underline-offset-4"
              onClick={props.onReset}
              type="button"
            >
              Clear all
            </button>
          )}
        </div>
      </details>

      <div className="hidden lg:block">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-[0.75rem] font-semibold">
            <SlidersHorizontal aria-hidden="true" size={16} />
            Filter &amp; Refine
          </h2>
          {props.hasActiveFilters && (
            <button
              className="text-[0.66rem] font-medium text-ink-muted underline underline-offset-4 hover:text-obsidian"
              onClick={props.onReset}
              type="button"
            >
              Clear all
            </button>
          )}
        </div>
        <FilterOptions {...props} />
      </div>
    </aside>
  )
}
