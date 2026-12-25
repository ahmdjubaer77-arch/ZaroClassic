import { X } from 'lucide-react'
import type { ReactNode } from 'react'

export function AdminDialog({
  title,
  description,
  onClose,
  children,
  wide = false,
}: {
  title: string
  description?: string
  onClose: () => void
  children: ReactNode
  wide?: boolean
}) {
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-obsidian/45 p-0 backdrop-blur-[3px] sm:items-center sm:p-5">
      <button
        aria-label="Close dialog"
        className="absolute inset-0 cursor-default"
        onClick={onClose}
        type="button"
      />
      <section
        aria-modal="true"
        className={`relative flex max-h-[94vh] w-full flex-col overflow-hidden border border-[#e7e2da] bg-[#faf9f6] shadow-[0_24px_90px_rgba(0,0,0,0.2)] sm:rounded-[1.5rem] ${wide ? 'max-w-5xl' : 'max-w-2xl'}`}
        role="dialog"
      >
        <header className="z-10 flex shrink-0 items-center justify-between gap-5 border-b border-[#e9e5dd] bg-[#faf9f6]/95 px-5 py-4 backdrop-blur sm:px-7 sm:py-5">
          <div className="flex min-w-0 items-center gap-4">
            <img
              alt=""
              aria-hidden="true"
              className="size-11 shrink-0 rounded-xl bg-[#080807] object-contain p-1"
              src="/zaro-classic-logo.png"
            />
            <div className="min-w-0">
              <h2 className="font-display text-2xl tracking-[-0.035em] sm:text-[1.8rem]">{title}</h2>
              {description && (
                <p className="mt-1 text-xs leading-5 text-ink-muted">{description}</p>
              )}
            </div>
          </div>
          <button
            aria-label="Close dialog"
            className="grid size-10 shrink-0 place-items-center rounded-full border border-border bg-white transition-colors hover:bg-[#f4f1eb]"
            onClick={onClose}
            type="button"
          >
            <X aria-hidden="true" size={16} />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">{children}</div>
      </section>
    </div>
  )
}
