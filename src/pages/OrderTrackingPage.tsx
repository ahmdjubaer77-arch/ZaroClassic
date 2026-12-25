import { LoaderCircle, PackageCheck, Search } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PageContainer } from '../components/layout/PageContainer'
import {
  getCheckoutErrorMessage,
  trackCustomerOrder,
  type OrderTracking,
} from '../lib/checkoutApi'

const statusLabels: Record<string, string> = {
  pending: 'Order received',
  confirmed: 'Confirmed',
  processing: 'Preparing your order',
  shipped: 'On the way',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

export function OrderTrackingPage() {
  const [searchParams] = useSearchParams()
  const [trackingNumber, setTrackingNumber] = useState(
    searchParams.get('trackingNumber') ?? '',
  )
  const [phone, setPhone] = useState('')
  const [tracking, setTracking] = useState<OrderTracking | null>(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isLoading) return

    setIsLoading(true)
    setError('')
    setTracking(null)
    try {
      const result = await trackCustomerOrder(trackingNumber.trim(), phone.trim())
      setTracking(result)
    } catch (caughtError) {
      setError(getCheckoutErrorMessage(caughtError))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <PageContainer className="py-12 sm:py-16 lg:py-20">
      <p className="mb-3 text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-ink-muted">
        ZaroClassic &nbsp; / &nbsp; Order tracking
      </p>
      <h1 className="border-b border-border pb-7 font-display text-4xl font-normal tracking-[-0.045em] sm:text-6xl">
        Track your order
      </h1>
      <div className="mx-auto grid max-w-4xl gap-10 pt-8 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <section>
          <h2 className="font-display text-2xl">Shipment lookup</h2>
          <p className="mt-2 text-sm leading-6 text-ink-muted">
            Enter the tracking number from your confirmation and the phone number used at checkout.
          </p>
          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <label className="checkout-field">
              <span>Tracking number</span>
              <input
                autoComplete="off"
                maxLength={40}
                onChange={(event) => setTrackingNumber(event.currentTarget.value)}
                placeholder="ZCT-..."
                required
                value={trackingNumber}
              />
            </label>
            <label className="checkout-field">
              <span>Checkout phone number</span>
              <input
                autoComplete="tel"
                maxLength={30}
                onChange={(event) => setPhone(event.currentTarget.value)}
                pattern="[+0-9() .-]{7,30}"
                placeholder="+880 1XXXXXXXXX"
                required
                type="tel"
                value={phone}
              />
            </label>
            {error && (
              <p aria-live="polite" className="checkout-message checkout-message-error" role="alert">
                {error}
              </p>
            )}
            <button
              className="glass-button glass-button-dark flex min-h-12 w-full items-center justify-center px-5 text-xs font-semibold uppercase tracking-[0.12em] disabled:cursor-wait disabled:opacity-60"
              disabled={isLoading}
              type="submit"
            >
              {isLoading ? (
                <>
                  <LoaderCircle aria-hidden="true" className="mr-2 animate-spin" size={16} />
                  Looking up…
                </>
              ) : (
                <>
                  <Search aria-hidden="true" className="mr-2" size={15} />
                  Track order
                </>
              )}
            </button>
          </form>
        </section>

        <section aria-live="polite" aria-label="Tracking result">
          {tracking ? (
            <div className="glass-panel rounded-3xl p-5 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="break-all text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-ink-muted">
                    {tracking.trackingNumber}
                  </p>
                  <h2 className="mt-2 font-display text-2xl">
                    {statusLabels[tracking.status] ?? tracking.status}
                  </h2>
                  <p className="mt-1 text-xs text-ink-muted">
                    Order {tracking.orderNumber} · {tracking.shippingZone.name}
                  </p>
                </div>
                <PackageCheck aria-hidden="true" className="shrink-0 text-ink-muted" size={23} />
              </div>

              {tracking.status !== 'cancelled' && (
                <div className="mt-5 bg-[#f3f0e9] p-4 text-sm">
                  Estimated delivery:{' '}
                  <strong>
                    {new Date(tracking.estimatedDelivery.from).toLocaleDateString()}–
                    {new Date(tracking.estimatedDelivery.to).toLocaleDateString()}
                  </strong>
                </div>
              )}

              <ol className="mt-6">
                {tracking.statusHistory.map((entry, index) => (
                  <li
                    className="relative flex gap-4 pb-6 last:pb-0"
                    key={`${entry.status}-${entry.changedAt}-${index}`}
                  >
                    {index < tracking.statusHistory.length - 1 && (
                      <span
                        aria-hidden="true"
                        className="absolute left-[0.4rem] top-3 h-full w-px bg-border"
                      />
                    )}
                    <span
                      aria-hidden="true"
                      className="relative mt-1 size-[0.85rem] shrink-0 rounded-full border border-obsidian bg-ivory"
                    />
                    <span className="min-w-0">
                      <span className="block text-sm font-medium">
                        {statusLabels[entry.status] ?? entry.status}
                      </span>
                      {entry.note && (
                        <span className="mt-1 block text-xs text-ink-muted">
                          {entry.note}
                        </span>
                      )}
                      <time className="mt-1 block text-[0.68rem] text-ink-muted">
                        {new Date(entry.changedAt).toLocaleString()}
                      </time>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          ) : (
            <div className="flex min-h-48 items-center justify-center border border-dashed border-border p-6 text-center text-sm text-ink-muted">
              Tracking updates will appear here after you look up your shipment.
            </div>
          )}
        </section>
      </div>
      <div className="mt-10 text-center">
        <Link className="text-xs underline underline-offset-4" to="/shop">
          Continue shopping
        </Link>
      </div>
    </PageContainer>
  )
}
