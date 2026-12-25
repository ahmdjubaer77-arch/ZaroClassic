import { ArrowRight, Eye, Heart, ShoppingBag, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { formatPrice } from '../../lib/formatPrice'
import type { StorefrontProduct } from '../../lib/storefrontApi'
import { useCustomerWishlist } from '../../context/useCustomerWishlist'
import { CustomerApiError } from '../../lib/customerApi'

type ProductCardProps = {
  product: StorefrontProduct
  variant?: 'default' | 'editorial' | 'shop' | 'list'
  badge?: string
}

export function ProductCard({
  product,
  variant = 'default',
  badge,
}: ProductCardProps) {
  const isEditorial = variant === 'editorial'
  const isShop = variant === 'shop' || variant === 'list'
  const isList = variant === 'list'
  const cardBadge = badge ?? product.label
  const [quickViewOpen, setQuickViewOpen] = useState(false)
  const [wishlistError, setWishlistError] = useState('')
  const quickViewDialog = useRef<HTMLDialogElement>(null)
  const navigate = useNavigate()
  const {
    isLoading: isWishlistLoading,
    pendingSlugs,
    slugs,
    toggleWishlist,
  } = useCustomerWishlist()
  const isWishlisted = slugs.includes(product.slug)
  const isWishlistPending = pendingSlugs.includes(product.slug)

  async function handleWishlistClick() {
    setWishlistError('')
    try {
      await toggleWishlist(product.slug)
    } catch (error) {
      if (error instanceof CustomerApiError && error.status === 401) {
        navigate('/login')
        return
      }
      setWishlistError(
        error instanceof Error ? error.message : 'Wishlist could not be updated.',
      )
    }
  }

  useEffect(() => {
    const dialog = quickViewDialog.current

    if (!dialog) return
    if (quickViewOpen && !dialog.open) dialog.showModal()
    if (!quickViewOpen && dialog.open) dialog.close()
  }, [quickViewOpen])

  return (
    <article
      className={`group min-w-0 ${
        isEditorial
          ? 'product-editorial-card flex h-full flex-col overflow-hidden rounded-[1.4rem]'
          : isShop
            ? `shop-product-card ${isList ? 'shop-product-card-list' : 'flex h-full flex-col overflow-hidden rounded-[1.35rem]'}`
            : ''
      }`}
    >
      <div
        className={`relative isolate overflow-hidden bg-sand/15 ${
          isEditorial
            ? 'aspect-[0.82/1]'
            : isShop
              ? `aspect-[0.86/1] ${isList ? 'w-36 shrink-0 sm:w-52' : ''}`
            : 'aspect-[0.78/1] rounded-2xl'
        }`}
      >
        <Link
          aria-label={`View ${product.name}`}
          className="absolute inset-0"
          to={`/product/${product.slug}`}
        >
          <img
            alt={product.imageAlt}
            className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            loading="lazy"
            src={product.image}
          />
        </Link>
        {cardBadge && (
          <span
            className={`glass-panel absolute left-3 top-3 rounded-full px-3 py-1.5 font-semibold uppercase tracking-[0.12em] text-obsidian ${
              isEditorial ? 'text-[0.6rem]' : 'text-[0.55rem]'
            }`}
          >
            {cardBadge}
          </span>
        )}
        {(isEditorial || isShop) && (
          <button
            aria-label={`${isWishlisted ? 'Remove' : 'Add'} ${product.name} ${
              isWishlisted ? 'from' : 'to'
            } wishlist`}
            aria-pressed={isWishlisted}
            className={`glass-icon-button absolute right-3 top-3 inline-flex size-10 items-center justify-center text-obsidian disabled:cursor-wait disabled:opacity-60 ${
              isWishlisted ? 'text-red-700' : ''
            }`}
            disabled={isWishlistLoading || isWishlistPending}
            onClick={() => void handleWishlistClick()}
            type="button"
          >
            <Heart
              aria-hidden="true"
              fill={isWishlisted ? 'currentColor' : 'none'}
              size={16}
              strokeWidth={1.6}
            />
          </button>
        )}
        {wishlistError && (
          <span
            className="absolute bottom-3 left-3 z-10 max-w-[calc(100%-4.5rem)] bg-red-50 px-2 py-1 text-[0.62rem] text-red-800"
            role="alert"
          >
            {wishlistError}
          </span>
        )}
        {isShop && (
          <button
            className="glass-button glass-button-light shop-quick-view-button inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 text-[0.65rem] font-semibold text-obsidian"
            onClick={() => setQuickViewOpen(true)}
            type="button"
          >
            <Eye aria-hidden="true" size={14} />
            Quick View
          </button>
        )}
        <Link
          aria-label={`Choose options for ${product.name}`}
          className={`glass-icon-button absolute bottom-3 right-3 inline-flex items-center justify-center text-obsidian ${
            isEditorial || isShop ? 'size-10' : 'size-9'
          }`}
          to={`/product/${product.slug}`}
        >
          <ShoppingBag
            aria-hidden="true"
            size={isEditorial ? 17 : 15}
            strokeWidth={1.6}
          />
        </Link>
      </div>
      <div
        className={
          isEditorial
            ? 'min-h-32 p-4 sm:p-5'
            : isShop
              ? `shop-product-info min-w-0 flex-1 p-3 sm:p-3.5 ${isList ? 'sm:p-5' : ''}`
              : 'pt-3'
        }
      >
        <div
          className={`flex gap-2 ${
            isEditorial || isShop
              ? 'flex-col items-start'
              : 'items-start justify-between'
          }`}
        >
          <Link
            className={`min-w-0 text-obsidian transition-colors hover:text-ink-muted ${
              isEditorial
                ? 'font-display text-sm font-medium leading-snug sm:text-base'
                : isShop
                  ? 'text-[0.78rem] font-semibold leading-snug sm:text-sm'
                : 'text-xs font-medium leading-snug sm:text-sm'
            }`}
            to={`/product/${product.slug}`}
          >
            {product.name}
          </Link>
          <span className="flex shrink-0 flex-wrap items-baseline gap-x-2 font-semibold leading-tight text-obsidian">
            <span className={isEditorial || isShop ? 'text-sm sm:text-base' : 'text-xs sm:text-sm'}>
              {product.price}
            </span>
            {product.priceValue < product.regularPriceValue && (
              <span className="text-xs font-normal text-ink-muted line-through">
                {formatPrice(product.regularPriceValue)}
              </span>
            )}
          </span>
        </div>
        {product.swatches && (
          <div
            aria-label={`Available colors: ${product.swatches
              .map((swatch) => swatch.name)
              .join(', ')}`}
            className="mt-2.5 flex items-center gap-2"
            role="img"
          >
            {product.swatches.map((swatch) => (
              <span
                aria-hidden="true"
                className="size-3.5 rounded-full border border-obsidian/10"
                key={swatch.name}
                style={{ backgroundColor: swatch.color }}
              />
            ))}
          </div>
        )}
      </div>
      {isShop && (
        <dialog
          aria-labelledby={`quick-view-${product.slug}`}
          className="quick-view-dialog fixed m-auto max-h-[90vh] w-[min(92vw,54rem)] max-w-none overflow-hidden rounded-[1.5rem] border border-white/80 bg-[#f7f4ef] p-0 text-obsidian shadow-2xl backdrop:bg-obsidian/55"
          onCancel={(event) => {
            event.preventDefault()
            setQuickViewOpen(false)
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setQuickViewOpen(false)
            }
          }}
          onClose={() => setQuickViewOpen(false)}
          ref={quickViewDialog}
        >
          <div className="grid max-h-[90vh] overflow-y-auto sm:grid-cols-2">
            <img
              alt={product.imageAlt}
              className="aspect-[0.9/1] size-full object-cover"
              src={product.image}
            />
            <div className="flex flex-col p-5 sm:p-8">
              <button
                aria-label="Close quick view"
                className="glass-icon-button mb-6 inline-flex size-9 self-end items-center justify-center text-obsidian"
                onClick={() => setQuickViewOpen(false)}
                type="button"
              >
                <X aria-hidden="true" size={17} />
              </button>
              <p className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-ink-muted">
                {product.category}
              </p>
              <h2
                className="mt-2 font-display text-3xl leading-tight"
                id={`quick-view-${product.slug}`}
              >
                {product.name}
              </h2>
              <p className="mt-3 text-lg font-semibold">{product.price}</p>
              <p className="mt-4 text-sm leading-6 text-ink-muted">
                {product.description}
              </p>
              <Link
                className="glass-button glass-button-dark mt-auto inline-flex min-h-12 items-center justify-center gap-2 px-5 text-xs font-semibold uppercase tracking-[0.1em]"
                onClick={() => setQuickViewOpen(false)}
                to={`/product/${product.slug}`}
              >
                View product details
                <ArrowRight aria-hidden="true" size={15} />
              </Link>
            </div>
          </div>
        </dialog>
      )}
    </article>
  )
}
