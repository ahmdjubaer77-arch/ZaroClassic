import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'

type SizeGuideModalProps = {
  isOpen: boolean
  category: string
  sizes: string[]
  onClose: () => void
}

export function SizeGuideModal({
  isOpen,
  category,
  sizes,
  onClose,
}: SizeGuideModalProps) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const element = dialog.current

    if (!element) return
    if (isOpen && !element.open) element.showModal()
    if (!isOpen && element.open) element.close()
  }, [isOpen])

  return (
    <dialog
      aria-labelledby="size-guide-title"
      className="glass-panel fixed inset-0 m-auto max-h-[85vh] w-[calc(100%-2rem)] max-w-lg rounded-3xl border p-6 text-obsidian shadow-2xl backdrop:bg-obsidian/55 sm:p-8"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      ref={dialog}
    >
      <div className="flex items-start justify-between gap-5">
        <div>
          <p className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-ink-muted">
            Find your fit
          </p>
          <h2
            className="mt-2 font-display text-3xl tracking-[-0.03em]"
            id="size-guide-title"
          >
            Size guide
          </h2>
        </div>
        <button
          aria-label="Close size guide"
          className="glass-icon-button inline-flex size-9 shrink-0 items-center justify-center"
          onClick={onClose}
          type="button"
        >
          <X aria-hidden="true" size={18} />
        </button>
      </div>
      <p className="mt-4 text-sm leading-6 text-ink-muted">
        {category} sizing is designed for an easy, everyday fit. If you are
        between sizes, we recommend choosing the larger size.
      </p>
      <div className="mt-6 border-y border-border">
        <div className="grid grid-cols-2 border-b border-border py-3 text-xs font-semibold uppercase tracking-[0.1em]">
          <span>Available size</span>
          <span>Fit note</span>
        </div>
        {sizes.map((size) => (
          <div
            className="grid grid-cols-2 border-b border-border/70 py-3 text-sm last:border-0"
            key={size}
          >
            <span>{size}</span>
            <span className="text-ink-muted">
              {size === 'One size' ? 'Adjustable' : 'Regular fit'}
            </span>
          </div>
        ))}
      </div>
    </dialog>
  )
}
