import { ArrowDownRight, ArrowUpRight, LoaderCircle } from 'lucide-react'
import { useCallback, useState, type FormEvent } from 'react'
import {
  adjustInventory,
  getInventoryAdjustments,
  type AdminProduct,
} from '../../lib/adminApi'
import { useAdminResource } from '../../hooks/useAdminResource'
import { AdminDialog } from './AdminDialog'
import { AdminError, AdminLoading } from './AdminPrimitives'
import { Input } from '../ui/Input'

function formatAdjustmentDate(value: string) {
  return new Date(value).toLocaleString()
}

export function InventoryAdjustmentDialog({
  product,
  variant,
  canAdjust,
  onClose,
  onAdjusted,
}: {
  product: AdminProduct
  variant: AdminProduct['variants'][number]
  canAdjust: boolean
  onClose: () => void
  onAdjusted: () => void
}) {
  const [change, setChange] = useState('')
  const [reason, setReason] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const loadHistory = useCallback(
    () => getInventoryAdjustments(product._id, variant.sku),
    [product._id, variant.sku],
  )
  const {
    data: history,
    error: historyError,
    isLoading: isLoadingHistory,
    refresh,
  } = useAdminResource(loadHistory)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving) return
    const delta = Number(change)
    if (!Number.isSafeInteger(delta) || delta === 0) {
      setError('Enter a non-zero whole number of units to add or remove.')
      return
    }

    setIsSaving(true)
    setError('')
    setSuccess('')
    try {
      const result = await adjustInventory(
        product._id,
        variant.sku,
        delta,
        reason.trim(),
      )
      setSuccess(`Stock updated: ${result.previousStock} → ${result.newStock} units.`)
      setChange('')
      setReason('')
      refresh()
      onAdjusted()
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Stock adjustment failed.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <AdminDialog
      description="Every change is recorded with its previous balance, new balance, reason, and admin."
      onClose={onClose}
      title="Adjust inventory"
    >
      <div className="mb-5 flex items-center justify-between gap-4 border border-[#e9e5dd] bg-white p-4">
        <span>
          <span className="block text-sm font-medium">{product.name}</span>
          <span className="mt-1 block text-xs text-ink-muted">
            {variant.color.name} / {variant.size} · {variant.sku}
          </span>
        </span>
        <span className="text-right">
          <span className="block font-display text-2xl">{variant.stock}</span>
          <span className="text-[0.62rem] uppercase tracking-[0.12em] text-ink-muted">on hand</span>
        </span>
      </div>

      {error && (
        <p aria-live="polite" className="mb-4 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900" role="alert">
          {error}
        </p>
      )}
      {success && (
        <p aria-live="polite" className="mb-4 border border-[#d6e5d7] bg-[#edf5ed] px-4 py-3 text-sm text-[#345b3c]" role="status">
          {success}
        </p>
      )}

      {canAdjust && (
      <form className="grid gap-4 border-b border-border pb-6 sm:grid-cols-[0.7fr_1.3fr_auto] sm:items-end" onSubmit={handleSubmit}>
        <Input
          hint="Use a negative value to remove units."
          label="Stock change"
          max="10000"
          min="-10000"
          onChange={(event) => setChange(event.currentTarget.value)}
          required
          type="number"
          value={change}
        />
        <Input
          label="Reason"
          maxLength={200}
          onChange={(event) => setReason(event.currentTarget.value)}
          placeholder="e.g. New shipment received"
          required
          value={reason}
        />
        <button
          className="inline-flex min-h-12 items-center justify-center gap-2 bg-obsidian px-4 text-[0.65rem] font-semibold uppercase tracking-[0.11em] text-white disabled:opacity-60"
          disabled={isSaving}
          type="submit"
        >
          {isSaving ? <LoaderCircle aria-hidden="true" className="animate-spin" size={14} /> : null}
          {isSaving ? 'Saving…' : 'Adjust stock'}
        </button>
      </form>
      )}

      <section className="pt-6">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-xl">Adjustment history</h3>
          <span className="text-[0.65rem] text-ink-muted">
            {history?.meta.total ?? 0} records
          </span>
        </div>
        {isLoadingHistory ? (
          <AdminLoading label="Loading adjustment history…" />
        ) : historyError ? (
          <AdminError message={historyError} onRetry={refresh} />
        ) : history?.data.length ? (
          <ol className="divide-y divide-[#eeeae3] border border-[#e9e5dd] bg-white">
            {history.data.map((entry) => (
              <li className="flex flex-wrap items-center justify-between gap-3 px-4 py-3" key={entry._id}>
                <span className="flex min-w-0 items-center gap-3">
                  <span className={`grid size-8 shrink-0 place-items-center ${entry.delta > 0 ? 'bg-[#eaf2eb] text-[#345b3c]' : 'bg-[#f5e9e6] text-[#8c4c40]'}`}>
                    {entry.delta > 0 ? (
                      <ArrowUpRight aria-hidden="true" size={14} />
                    ) : (
                      <ArrowDownRight aria-hidden="true" size={14} />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-medium">{entry.reason}</span>
                    <span className="mt-1 block text-[0.62rem] text-ink-muted">
                      {entry.actor?.name ?? 'Admin'} · {formatAdjustmentDate(entry.createdAt)}
                    </span>
                  </span>
                </span>
                <span className="text-right">
                  <span className={`block text-sm font-semibold ${entry.delta > 0 ? 'text-[#345b3c]' : 'text-[#8c4c40]'}`}>
                    {entry.delta > 0 ? '+' : ''}{entry.delta}
                  </span>
                  <span className="mt-1 block text-[0.62rem] text-ink-muted">
                    {entry.previousStock} → {entry.newStock}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <div className="grid min-h-24 place-items-center border border-dashed border-border text-xs text-ink-muted">
            No manual adjustments recorded for this variant.
          </div>
        )}
      </section>
      <footer className="mt-5 flex justify-end">
        <button
          className="min-h-10 border border-border bg-white px-4 text-xs"
          onClick={onClose}
          type="button"
        >
          Close
        </button>
      </footer>
    </AdminDialog>
  )
}
