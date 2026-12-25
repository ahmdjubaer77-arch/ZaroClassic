import { ArrowRight, ShoppingBag, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useCartCount } from '../../context/useCartCount'
import { formatPrice } from '../../lib/formatPrice'
import { CartLineItem } from './CartLineItem'

export function CartDrawer() {
  const {
    cartLines,
    itemCount,
    estimatedSubtotal,
    isCartOpen,
    notice,
    clearNotice,
    closeCart,
  } = useCartCount()
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const element = dialog.current

    if (!element) return
    if (isCartOpen && !element.open) element.showModal()
    if (!isCartOpen && element.open) element.close()
  }, [isCartOpen])

  return (
    <dialog
      aria-labelledby="cart-drawer-title"
      className="glass-panel fixed inset-y-0 right-0 m-0 ml-auto h-full max-h-full w-[min(100%,30rem)] rounded-l-3xl border-0 p-0 text-obsidian shadow-2xl backdrop:bg-obsidian/50"
      onCancel={(event) => {
        event.preventDefault()
        closeCart()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) closeCart()
      }}
      ref={dialog}
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-border px-5 py-5 sm:px-7">
          <div>
            <p className="text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-ink-muted">
              ZaroClassic
            </p>
            <h2 className="mt-1 font-display text-2xl" id="cart-drawer-title">
              Your bag <span className="text-ink-muted">({itemCount})</span>
            </h2>
          </div>
          <button
            aria-label="Close shopping bag"
            className="glass-icon-button inline-flex size-10 items-center justify-center"
            onClick={closeCart}
            type="button"
          >
            <X aria-hidden="true" size={19} />
          </button>
        </div>

        {notice && (
          <div className="flex items-start justify-between gap-4 bg-[#e9ddce] px-5 py-3 text-xs sm:px-7">
            <p>{notice}</p>
            <button
              aria-label="Dismiss shopping bag notice"
              className="shrink-0 underline underline-offset-2"
              onClick={clearNotice}
              type="button"
            >
              Dismiss
            </button>
          </div>
        )}

        {cartLines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <ShoppingBag
              aria-hidden="true"
              className="text-sand"
              size={32}
              strokeWidth={1.3}
            />
            <h3 className="mt-5 font-display text-2xl">Your bag is empty</h3>
            <p className="mt-2 max-w-xs text-sm leading-6 text-ink-muted">
              The best things are the ones you reach for every day.
            </p>
            <Link
              className="glass-button glass-button-dark mt-6 inline-flex min-h-11 items-center gap-2 px-5 text-xs font-semibold uppercase tracking-[0.1em]"
              onClick={closeCart}
              to="/shop"
            >
              Discover the collection
              <ArrowRight aria-hidden="true" size={14} />
            </Link>
          </div>
        ) : (
          <>
            <div className="min-h-0 flex-1 overflow-y-auto px-5 sm:px-7">
              {cartLines.map((line) => (
                <CartLineItem key={line.id} line={line} />
              ))}
            </div>
            <div className="border-t border-border px-5 pb-6 pt-5 sm:px-7">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.12em]">
                  Estimated subtotal
                </span>
                <span className="text-lg font-semibold">
                  {formatPrice(estimatedSubtotal)}
                </span>
              </div>
              <p className="mt-2 text-[0.68rem] leading-5 text-ink-muted">
                Final pricing, delivery, and availability are confirmed at
                checkout.
              </p>
              <Link
                className="glass-button glass-button-dark mt-4 flex min-h-12 items-center justify-center px-5 text-xs font-semibold uppercase tracking-[0.12em]"
                onClick={closeCart}
                to="/checkout"
              >
                Continue to checkout
              </Link>
              <Link
                className="mt-4 block text-center text-xs font-semibold underline underline-offset-4"
                onClick={closeCart}
                to="/cart"
              >
                View full bag
              </Link>
            </div>
          </>
        )}
      </div>
    </dialog>
  )
}
