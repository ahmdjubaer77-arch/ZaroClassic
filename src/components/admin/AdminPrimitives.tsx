import { AlertCircle, ArrowUpRight, LoaderCircle, PackageOpen, Search } from 'lucide-react'
import type { ReactNode } from 'react'

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-5 border-b border-[#e7e2da] pb-6">
      <div>
        <p className="mb-2 text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-[#89857c]">
          {eyebrow}
        </p>
        <h1 className="font-display text-4xl font-normal tracking-[-0.04em] sm:text-[2.8rem]">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-muted">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  )
}

export function AdminStatCard({
  label,
  value,
  note,
  icon,
}: {
  label: string
  value: string
  note: string
  icon: ReactNode
}) {
  return (
    <article className="border border-[#e9e5dd] bg-white p-5 transition-shadow hover:shadow-[0_8px_24px_rgba(27,25,21,0.045)] sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <span className="text-[0.62rem] font-semibold uppercase tracking-[0.15em] text-ink-muted">
          {label}
        </span>
        <span className="grid size-9 place-items-center bg-[#f4f1eb] text-[#5e5a52]">
          {icon}
        </span>
      </div>
      <p className="mt-6 font-display text-3xl tracking-[-0.035em]">{value}</p>
      <p className="mt-2 text-xs text-ink-muted">{note}</p>
    </article>
  )
}

export type AdminColumn<T> = {
  key: string
  header: string
  render: (row: T) => ReactNode
  className?: string
}

export function AdminTable<T>({
  columns,
  rows,
  rowKey,
  emptyTitle = 'Nothing here yet',
  emptyDescription = 'Records will appear here when available.',
  emptyAction,
}: {
  columns: AdminColumn<T>[]
  rows: T[]
  rowKey: (row: T) => string
  emptyTitle?: string
  emptyDescription?: string
  emptyAction?: ReactNode
}) {
  if (rows.length === 0) {
    return (
      <div className="admin-empty-state">
        <div className="admin-empty-content">
          <span className="admin-empty-icon"><PackageOpen aria-hidden="true" size={32} strokeWidth={1.4} /></span>
          <p className="mt-5 font-display text-2xl tracking-[-0.03em]">{emptyTitle}</p>
          <p className="mt-2 max-w-sm text-sm leading-6 text-ink-muted">
            {emptyDescription}
          </p>
          {emptyAction && <div className="mt-5">{emptyAction}</div>}
        </div>
      </div>
    )
  }

  return (
    <div className="overflow-hidden border border-[#e9e5dd] bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left">
          <thead className="bg-[#f7f5f0]">
            <tr>
              {columns.map((column) => (
                <th
                  className={`px-4 py-3 text-[0.58rem] font-semibold uppercase tracking-[0.15em] text-ink-muted sm:px-5 ${column.className ?? ''}`}
                  key={column.key}
                  scope="col"
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eeeae3]">
            {rows.map((row) => (
              <tr className="transition-colors hover:bg-[#fcfbf9]" key={rowKey(row)}>
                {columns.map((column) => (
                  <td
                    className={`px-4 py-3.5 text-xs sm:px-5 ${column.className ?? ''}`}
                    key={column.key}
                  >
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function AdminStatusBadge({ status }: { status: string }) {
  const tone =
    status === 'active' || status === 'delivered' || status === 'approved'
      ? 'bg-[#eaf2eb] text-[#345b3c]'
      : status === 'pending' || status === 'processing' || status === 'out_for_delivery'
        ? 'bg-[#f7f0df] text-[#80652d]'
        : status === 'cancelled' || status === 'inactive' || status === 'rejected'
          ? 'bg-[#f5e9e6] text-[#8c4c40]'
          : 'bg-[#efeee9] text-[#656259]'

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.62rem] capitalize ${tone}`}>
      <span className="size-1.5 rounded-full bg-current opacity-70" />
      {status.replaceAll('_', ' ')}
    </span>
  )
}

export function AdminSearch({
  value,
  onChange,
  onSubmit,
  placeholder = 'Search records',
}: {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  placeholder?: string
}) {
  return (
    <form
      className="flex min-h-10 max-w-md flex-1 items-center border border-[#e4dfd6] bg-white focus-within:border-[#8c877c]"
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit()
      }}
      role="search"
    >
      <Search aria-hidden="true" className="ml-3 shrink-0 text-ink-muted" size={15} />
      <input
        aria-label={placeholder}
        className="min-w-0 flex-1 bg-transparent px-3 py-2 text-xs outline-none placeholder:text-[#9d998f]"
        onChange={(event) => onChange(event.currentTarget.value)}
        placeholder={placeholder}
        value={value}
      />
      <button
        aria-label="Apply search"
        className="grid min-h-10 w-10 place-items-center text-ink-muted transition-colors hover:text-obsidian"
        type="submit"
      >
        <ArrowUpRight aria-hidden="true" size={15} />
      </button>
    </form>
  )
}

export function AdminLoading({ label = 'Loading workspace data…' }: { label?: string }) {
  return (
    <div className="flex min-h-52 items-center justify-center gap-3 text-xs text-ink-muted">
      <LoaderCircle aria-hidden="true" className="animate-spin" size={16} />
      {label}
    </div>
  )
}

export function AdminError({
  message,
  onRetry,
}: {
  message: string
  onRetry: () => void
}) {
  return (
    <div className="flex items-start gap-3 border border-red-200 bg-red-50 px-4 py-4 text-sm text-red-900">
      <AlertCircle aria-hidden="true" className="mt-0.5 shrink-0" size={16} />
      <div>
        <p>{message}</p>
        <button
          className="mt-2 text-xs font-semibold underline underline-offset-4"
          onClick={onRetry}
          type="button"
        >
          Try again
        </button>
      </div>
    </div>
  )
}

export function AdminModuleUnavailable({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <div className="border border-[#e9e5dd] bg-white p-6 sm:p-8">
      <div className="mb-5 grid size-11 place-items-center bg-[#f4f1eb] text-ink-muted">
        <AlertCircle aria-hidden="true" size={18} />
      </div>
      <h2 className="font-display text-2xl">{title}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-muted">{description}</p>
    </div>
  )
}
