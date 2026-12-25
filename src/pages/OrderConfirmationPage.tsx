import { Check, PackageCheck } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { PageContainer } from '../components/layout/PageContainer'
import { formatPrice } from '../lib/formatPrice'
import type { CheckoutOrder } from '../lib/checkoutApi'

type ConfirmationState = {
  order?: CheckoutOrder
}

export function OrderConfirmationPage() {
  const location = useLocation()
  const order = (location.state as ConfirmationState | null)?.order

  if (!order) {
    return (
      <PageContainer className="py-16 sm:py-24">
        <p className="mb-3 text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-ink-muted">
          ZaroClassic &nbsp; / &nbsp; Order
        </p>
        <h1 className="font-display text-4xl font-normal tracking-[-0.04em] sm:text-5xl">
          Order details are unavailable.
        </h1>
        <p className="mt-4 max-w-lg text-sm leading-6 text-ink-muted">
          This confirmation link may have been opened in a new session. Check your order confirmation details or contact customer care.
        </p>
        <Link className="mt-7 inline-flex underline underline-offset-4" to="/shop">
          Continue shopping
        </Link>
      </PageContainer>
    )
  }

  return (
    <PageContainer className="py-14 sm:py-20">
      <section className="glass-panel mx-auto max-w-2xl rounded-3xl px-5 py-9 sm:px-10 sm:py-12">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#e6eee4] text-[#31563a]">
          <Check aria-hidden="true" size={25} />
        </div>
        <p className="mt-6 text-center text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-ink-muted">
          ZaroClassic &nbsp; / &nbsp; Order confirmed
        </p>
        <h1 className="mt-3 text-center font-display text-4xl font-normal tracking-[-0.04em] sm:text-5xl">
          Thank you, {order.customer.name}.
        </h1>
        <p className="mt-3 text-center text-sm leading-6 text-ink-muted">
          Your order is placed. Please pay by cash when it is delivered.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-y border-border py-4 text-sm">
          <span className="text-ink-muted">Order number</span>
          <span className="max-w-[65%] break-all text-right font-semibold">{order.orderNumber}</span>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
          <span className="text-ink-muted">Tracking number</span>
          <span className="max-w-[65%] break-all text-right font-semibold">{order.trackingNumber}</span>
        </div>
        <div className="mt-2 text-right text-xs text-ink-muted">
          {order.shippingZone.name} · Estimated delivery{' '}
          {new Date(order.estimatedDelivery.from).toLocaleDateString()}–{new Date(order.estimatedDelivery.to).toLocaleDateString()}
        </div>

        <div className="mt-6 space-y-4">
          {order.items.map((item, index) => (
            <div className="flex justify-between gap-4 text-sm" key={`${item.sku}-${index}`}>
              <span className="min-w-0 break-words">
                {item.name} <span className="text-ink-muted">× {item.quantity}</span>
                <span className="mt-1 block text-xs text-ink-muted">
                  {item.color} / {item.size}
                </span>
              </span>
              <span className="shrink-0">{formatPrice(item.lineTotal)}</span>
            </div>
          ))}
        </div>

        <div className="mt-6 space-y-3 border-t border-border pt-5 text-sm">
          <div className="flex justify-between">
            <span className="text-ink-muted">Subtotal</span>
            <span>{formatPrice(order.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-muted">Shipping</span>
            <span>{order.shippingFee === 0 ? 'Free' : formatPrice(order.shippingFee)}</span>
          </div>
          <div className="flex justify-between border-t border-border pt-4 text-base font-semibold">
            <span>Total due on delivery</span>
            <span>{formatPrice(order.total)}</span>
          </div>
        </div>

        <div className="mt-8 flex items-start gap-3 bg-[#f3f0e9] p-4 text-xs leading-5">
          <PackageCheck aria-hidden="true" className="mt-0.5 shrink-0" size={17} />
          <p>
            Delivering to {order.customer.phone}, {order.customer.address.city}.
            {order.customer.email ? ` A confirmation will be sent to ${order.customer.email}.` : ''}
          </p>
        </div>

        <Link
          className="mt-5 flex min-h-11 items-center justify-center border border-border px-5 text-xs font-semibold uppercase tracking-[0.12em] transition-colors hover:border-obsidian"
          to={`/track-order?trackingNumber=${encodeURIComponent(order.trackingNumber)}`}
        >
          Track this order
        </Link>

        <Link
          className="glass-button glass-button-dark mt-3 flex min-h-12 items-center justify-center px-5 text-xs font-semibold uppercase tracking-[0.12em]"
          to="/shop"
        >
          Continue shopping
        </Link>
      </section>
    </PageContainer>
  )
}
