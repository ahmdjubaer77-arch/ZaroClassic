import { Download, LoaderCircle, MapPin, PackageCheck, UserRound } from 'lucide-react'
import { useCallback, useState } from 'react'
import {
  downloadAdminInvoice,
  getAdminOrder,
  setAdminOrderStatus,
  type AdminOrder,
} from '../../lib/adminApi'
import { formatPrice } from '../../lib/formatPrice'
import { useAdminResource } from '../../hooks/useAdminResource'
import { AdminDialog } from './AdminDialog'
import { AdminError, AdminLoading, AdminStatusBadge } from './AdminPrimitives'

const transitions: Record<string, string[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['processing', 'cancelled'],
  processing: ['shipped'],
  shipped: ['out_for_delivery', 'delivered'],
  out_for_delivery: ['delivered'],
  delivered: [],
  cancelled: [],
}

function orderDate(value: string) {
  return new Date(value).toLocaleString()
}

export function OrderDetailsDialog({
  order,
  canManage,
  onClose,
  onUpdated,
}: {
  order: AdminOrder
  canManage: boolean
  onClose: () => void
  onUpdated: () => void
}) {
  const loadOrder = useCallback(() => getAdminOrder(order._id), [order._id])
  const { data, error, isLoading, refresh } = useAdminResource(loadOrder)
  const [isSaving, setIsSaving] = useState(false)
  const [isGeneratingInvoice, setIsGeneratingInvoice] = useState(false)
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('')

  async function changeStatus(status: string) {
    if (!data || isSaving) return
    setIsSaving(true)
    setActionError('')
    setNotice('')
    try {
      await setAdminOrderStatus(data._id, status)
      setNotice(`Order status updated to ${status.replaceAll('_', ' ')}.`)
      refresh()
      onUpdated()
    } catch (caughtError) {
      setActionError(caughtError instanceof Error ? caughtError.message : 'Order status could not be updated.')
    } finally {
      setIsSaving(false)
    }
  }

  async function generateInvoice() {
    if (!data || isGeneratingInvoice) return
    setIsGeneratingInvoice(true)
    setActionError('')
    setNotice('')
    try {
      await downloadAdminInvoice(data._id, data.orderNumber)
      setNotice('Invoice generated and downloaded.')
    } catch (caughtError) {
      setActionError(caughtError instanceof Error ? caughtError.message : 'Invoice could not be generated.')
    } finally {
      setIsGeneratingInvoice(false)
    }
  }

  const address = [
    data?.customer.address?.line1,
    data?.customer.address?.line2,
    data?.customer.address?.city,
    data?.customer.address?.region,
    data?.customer.address?.postalCode,
    data?.customer.address?.country,
  ].filter(Boolean).join(', ')

  return (
    <AdminDialog
      description={`Full order record · ${order.orderNumber}`}
      onClose={onClose}
      title="Order details"
      wide
    >
      {isLoading ? (
        <AdminLoading label="Loading order details…" />
      ) : error ? (
        <AdminError message={error} onRetry={refresh} />
      ) : data ? (
        <>
          {actionError && (
            <p aria-live="polite" className="mb-4 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900" role="alert">
              {actionError}
            </p>
          )}
          {notice && (
            <p aria-live="polite" className="mb-4 border border-[#d6e5d7] bg-[#edf5ed] px-4 py-3 text-sm text-[#345b3c]" role="status">
              {notice}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 border border-[#e9e5dd] bg-white p-4">
            <div>
              <p className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-ink-muted">
                {data.trackingNumber}
              </p>
              <div className="mt-2 flex items-center gap-3">
                <h3 className="font-display text-2xl">{data.orderNumber}</h3>
                <AdminStatusBadge status={data.status} />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {canManage && (transitions[data.status] ?? []).length > 0 && (
                <label className="relative">
                  <span className="sr-only">Update order status</span>
                  <select
                    className="min-h-10 border border-border bg-white px-3 text-xs capitalize outline-none focus:border-obsidian disabled:opacity-50"
                    disabled={isSaving}
                    onChange={(event) => {
                      const status = event.currentTarget.value
                      if (status) void changeStatus(status)
                    }}
                    value=""
                  >
                    <option value="">{isSaving ? 'Saving…' : 'Update status'}</option>
                    {(transitions[data.status] ?? []).map((status) => (
                      <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>
                    ))}
                  </select>
                </label>
              )}
              <button
                className="inline-flex min-h-10 items-center gap-2 border border-obsidian bg-obsidian px-3 text-xs font-medium text-white disabled:opacity-60"
                disabled={isGeneratingInvoice}
                onClick={() => void generateInvoice()}
                type="button"
              >
                {isGeneratingInvoice ? (
                  <LoaderCircle aria-hidden="true" className="animate-spin" size={14} />
                ) : (
                  <Download aria-hidden="true" size={14} />
                )}
                {isGeneratingInvoice ? 'Generating…' : 'Generate invoice'}
              </button>
            </div>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <section className="border border-[#e9e5dd] bg-white p-4">
              <h3 className="flex items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-[0.15em] text-ink-muted">
                <UserRound aria-hidden="true" size={14} /> Customer details
              </h3>
              <p className="mt-4 text-sm font-medium">{data.customer.name}</p>
              <p className="mt-1 text-xs text-ink-muted">{data.customer.phone}</p>
              {data.customer.email && <p className="mt-1 text-xs text-ink-muted">{data.customer.email}</p>}
              <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-ink-muted">
                <MapPin aria-hidden="true" className="mt-0.5 shrink-0" size={14} />
                {address || 'No delivery address saved.'}
              </p>
            </section>
            <section className="border border-[#e9e5dd] bg-white p-4">
              <h3 className="flex items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-[0.15em] text-ink-muted">
                <PackageCheck aria-hidden="true" size={14} /> Fulfilment
              </h3>
              <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-xs">
                <dt className="text-ink-muted">Placed</dt><dd>{orderDate(data.createdAt)}</dd>
                <dt className="text-ink-muted">Payment</dt><dd className="capitalize">{data.paymentMethod?.replaceAll('_', ' ')} · {data.paymentStatus}</dd>
                <dt className="text-ink-muted">Delivery estimate</dt>
                <dd>
                  {data.estimatedDelivery
                    ? `${new Date(data.estimatedDelivery.from).toLocaleDateString()} – ${new Date(data.estimatedDelivery.to).toLocaleDateString()}`
                    : 'Not available'}
                </dd>
                {data.notes && <><dt className="text-ink-muted">Order note</dt><dd className="break-words">{data.notes}</dd></>}
              </dl>
            </section>
          </div>

          <section className="mt-4 border border-[#e9e5dd] bg-white">
            <div className="border-b border-[#eeeae3] px-4 py-3">
              <h3 className="font-display text-xl">Items</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-xs">
                <thead className="bg-[#f7f5f0] text-[0.58rem] uppercase tracking-[0.14em] text-ink-muted">
                  <tr><th className="px-4 py-3">Product</th><th className="px-4 py-3">Variant</th><th className="px-4 py-3">Qty</th><th className="px-4 py-3">Unit price</th><th className="px-4 py-3 text-right">Amount</th></tr>
                </thead>
                <tbody className="divide-y divide-[#eeeae3]">
                  {(data.items ?? []).map((item, index) => (
                    <tr key={`${item.sku}-${index}`}>
                      <td className="px-4 py-3 font-medium">{item.name}<span className="mt-1 block text-[0.62rem] font-normal text-ink-muted">{item.sku}</span></td>
                      <td className="px-4 py-3">{item.color} / {item.size}</td>
                      <td className="px-4 py-3">{item.quantity}</td>
                      <td className="px-4 py-3">{formatPrice(item.unitPrice)}</td>
                      <td className="px-4 py-3 text-right font-medium">{formatPrice(item.lineTotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="ml-auto max-w-xs space-y-2 border-t border-[#eeeae3] px-4 py-4 text-xs">
              <div className="flex justify-between"><span className="text-ink-muted">Subtotal</span><span>{formatPrice(data.subtotal ?? 0)}</span></div>
              <div className="flex justify-between"><span className="text-ink-muted">Shipping</span><span>{formatPrice(data.shippingFee ?? 0)}</span></div>
              <div className="flex justify-between border-t border-border pt-3 text-sm font-semibold"><span>Total</span><span>{formatPrice(data.total)}</span></div>
            </div>
          </section>

          <section className="mt-5">
            <h3 className="mb-3 font-display text-xl">Status history</h3>
            {data.statusHistory?.length ? (
              <ol className="divide-y divide-[#eeeae3] border border-[#e9e5dd] bg-white">
                {data.statusHistory.map((entry, index) => (
                  <li className="flex flex-wrap items-center justify-between gap-3 px-4 py-3" key={`${entry.status}-${entry.changedAt}-${index}`}>
                    <span className="flex items-center gap-3">
                      <AdminStatusBadge status={entry.status} />
                      {entry.note && <span className="text-xs text-ink-muted">{entry.note}</span>}
                    </span>
                    <time className="text-[0.65rem] text-ink-muted">{orderDate(entry.changedAt)}</time>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="border border-dashed border-border p-4 text-xs text-ink-muted">No status updates recorded.</p>
            )}
          </section>
        </>
      ) : null}
    </AdminDialog>
  )
}
