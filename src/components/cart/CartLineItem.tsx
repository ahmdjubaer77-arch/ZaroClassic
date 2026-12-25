import { Minus, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { CartLine } from '../../context/CartCountContext'
import { useCartCount } from '../../context/useCartCount'
import { formatPrice } from '../../lib/formatPrice'

type CartLineItemProps = {
  line: CartLine
}

export function CartLineItem({ line }: CartLineItemProps) {
  const { updateQuantity, removeItem } = useCartCount()
  const [error, setError] = useState('')

  function changeQuantity(quantity: number) {
    try {
      updateQuantity(line.id, quantity)
      setError('')
    } catch (caughtError) {
      if (!(caughtError instanceof Error)) throw caughtError
      setError(caughtError.message)
    }
  }

  return (
    <article className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-4 border-b border-border py-5 sm:grid-cols-[6rem_minmax(0,1fr)]">
      <Link
        aria-label={`View ${line.product.name}`}
        className="cart-line-image aspect-[0.78/1] overflow-hidden bg-[#eee8de]"
        to={`/product/${line.product.slug}`}
      >
        <img
          alt={line.product.imageAlt}
          className="size-full object-cover"
          loading="lazy"
          src={line.product.image}
        />
      </Link>

      <div className="flex min-w-0 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              className="font-display text-lg leading-tight tracking-[-0.02em] hover:text-ink-muted"
              to={`/product/${line.product.slug}`}
            >
              {line.product.name}
            </Link>
            <p className="mt-2 text-xs text-ink-muted">
              Color: {line.color} <span aria-hidden="true">·</span> Size:{' '}
              {line.size}
            </p>
            <p className="mt-1 text-xs font-medium">
              {formatPrice(line.product.priceValue)}
            </p>
          </div>
          <button
            aria-label={`Remove ${line.product.name}, ${line.color}, size ${line.size}`}
            className="glass-icon-button inline-flex size-10 shrink-0 items-center justify-center text-ink-muted"
            onClick={() => removeItem(line.id)}
            type="button"
          >
            <Trash2 aria-hidden="true" size={16} strokeWidth={1.6} />
          </button>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div className="cart-line-quantity inline-flex h-10 items-center border border-border">
            <button
              aria-label={`Decrease ${line.product.name} quantity`}
              className="glass-icon-button inline-flex size-10 items-center justify-center"
              disabled={line.quantity <= 1}
              onClick={() => changeQuantity(line.quantity - 1)}
              type="button"
            >
              <Minus aria-hidden="true" size={12} />
            </button>
            <span aria-live="polite" className="min-w-7 text-center text-xs">
              {line.quantity}
            </span>
            <button
              aria-label={`Increase ${line.product.name} quantity`}
              className="glass-icon-button inline-flex size-10 items-center justify-center disabled:cursor-not-allowed disabled:opacity-40"
              disabled={line.quantity >= line.availableStock}
              onClick={() => changeQuantity(line.quantity + 1)}
              type="button"
            >
              <Plus aria-hidden="true" size={12} />
            </button>
          </div>
          <span className="shrink-0 text-sm font-medium">
            {formatPrice(line.product.priceValue * line.quantity)}
          </span>
        </div>
        {error && (
          <p aria-live="polite" className="mt-2 text-xs text-red-700">
            {error}
          </p>
        )}
      </div>
    </article>
  )
}
