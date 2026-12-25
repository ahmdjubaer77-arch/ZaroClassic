import { ArrowRight, ShoppingBag } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CartLineItem } from '../components/cart/CartLineItem'
import { PageContainer } from '../components/layout/PageContainer'
import { useCartCount } from '../context/useCartCount'
import { formatPrice } from '../lib/formatPrice'

export function CartPage() {
  const {
    cartLines,
    itemCount,
    estimatedSubtotal,
    notice,
    clearNotice,
    clearCart,
  } = useCartCount()

  return (
    <PageContainer className="py-12 sm:py-16 lg:py-20">
      <p className="mb-3 text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-ink-muted">
        ZaroClassic &nbsp; / &nbsp; Your bag
      </p>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-7">
        <h1 className="font-display text-5xl font-normal tracking-[-0.045em] sm:text-6xl">
          Your bag
        </h1>
        <span className="text-sm text-ink-muted">
          {itemCount} {itemCount === 1 ? 'piece' : 'pieces'}
        </span>
      </div>

      {notice && (
        <div className="mt-5 flex items-start justify-between gap-4 bg-[#e9ddce] px-4 py-3 text-xs">
          <p>{notice}</p>
          <button
            className="shrink-0 underline underline-offset-2"
            onClick={clearNotice}
            type="button"
          >
            Dismiss
          </button>
        </div>
      )}

      {cartLines.length === 0 ? (
        <div className="flex flex-col items-center py-20 text-center sm:py-28">
          <ShoppingBag
            aria-hidden="true"
            className="text-sand"
            size={38}
            strokeWidth={1.3}
          />
          <h2 className="mt-6 font-display text-3xl tracking-[-0.03em]">
            Your bag is waiting.
          </h2>
          <p className="mt-3 max-w-md text-sm leading-6 text-ink-muted">
            Find the pieces you will wear on repeat, and they will be right here.
          </p>
          <Link
            className="glass-button glass-button-dark mt-7 inline-flex min-h-12 items-center gap-3 px-6 text-xs font-semibold uppercase tracking-[0.12em]"
            to="/shop"
          >
            Explore the collection
            <ArrowRight aria-hidden="true" size={15} />
          </Link>
        </div>
      ) : (
        <div className="grid gap-10 pt-2 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
          <section aria-label="Items in your shopping bag">
            <div className="flex justify-end pt-3">
              <button
                className="text-[0.65rem] font-medium text-ink-muted underline underline-offset-4 transition-colors hover:text-obsidian"
                onClick={clearCart}
                type="button"
              >
                Remove all
              </button>
            </div>
            {cartLines.map((line) => (
              <CartLineItem key={line.id} line={line} />
            ))}
            <Link
              className="mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] transition-colors hover:text-ink-muted"
              to="/shop"
            >
              <ArrowRight aria-hidden="true" className="rotate-180" size={14} />
              Continue shopping
            </Link>
          </section>

          <aside className="glass-panel h-fit rounded-3xl p-5 sm:p-7 lg:sticky lg:top-32">
            <h2 className="font-display text-2xl">Order summary</h2>
            <div className="mt-6 flex items-baseline justify-between gap-4 border-b border-border pb-5 text-sm">
              <span className="text-ink-muted">Estimated subtotal</span>
              <span className="font-semibold">
                {formatPrice(estimatedSubtotal)}
              </span>
            </div>
            <p className="mt-5 text-xs leading-6 text-ink-muted">
              Delivery and any applicable charges are calculated at checkout.
              This subtotal is an estimate; the server will confirm current
              prices and stock before an order is placed.
            </p>
            <Link
              className="glass-button glass-button-dark mt-6 flex min-h-12 items-center justify-center px-5 text-xs font-semibold uppercase tracking-[0.12em]"
              to="/checkout"
            >
              Continue to checkout
              <ArrowRight aria-hidden="true" className="ml-2" size={15} />
            </Link>
          </aside>
        </div>
      )}
    </PageContainer>
  )
}
