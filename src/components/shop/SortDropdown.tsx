export type ProductSort = 'newest' | 'price-asc' | 'price-desc'

type SortDropdownProps = {
  value: ProductSort
  onChange: (sort: ProductSort) => void
}

export function SortDropdown({ value, onChange }: SortDropdownProps) {
  return (
    <label className="flex items-center gap-2 text-xs text-ink-muted">
      <span className="hidden sm:inline">Sort by</span>
      <select
        aria-label="Sort products"
        className="glass-input h-10 rounded-full border px-4 text-xs font-medium text-obsidian focus:outline-none"
        onChange={(event) => {
          const nextSort = event.currentTarget.value
          if (
            nextSort === 'newest' ||
            nextSort === 'price-asc' ||
            nextSort === 'price-desc'
          ) {
            onChange(nextSort)
          }
        }}
        value={value}
      >
        <option value="newest">Newest</option>
        <option value="price-asc">Price: low to high</option>
        <option value="price-desc">Price: high to low</option>
      </select>
    </label>
  )
}
