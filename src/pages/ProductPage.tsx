import {
  ArrowRight,
  Heart,
  Minus,
  Plus,
  RefreshCw,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ProductGallery } from '../components/products/ProductGallery'
import { ProductGrid } from '../components/products/ProductGrid'
import { SizeGuideModal } from '../components/products/SizeGuideModal'
import { PageContainer } from '../components/layout/PageContainer'
import { SectionTitle } from '../components/ui'
import { useCartCount } from '../context/useCartCount'
import { useCustomerWishlist } from '../context/useCustomerWishlist'
import { shopProducts } from '../data/shop'
import { productDetails, type ProductDetail } from '../data/productDetails'
import { CustomerApiError } from '../lib/customerApi'
import { NotFoundPage } from './NotFoundPage'

function formatPrice(price: number) {
  return `৳${price.toLocaleString('en-US')}`
}

function ProductDetailContent({ product }: { product: ProductDetail }) {
  const navigate = useNavigate()
  const { addItem, cartLines, openCart } = useCartCount()
  const {
    isLoading: isWishlistLoading,
    pendingSlugs,
    slugs,
    toggleWishlist,
  } = useCustomerWishlist()
  const [selectedColor, setSelectedColor] = useState(() => {
    const colorInProductName = product.swatches?.find((swatch) =>
      product.name.toLowerCase().includes(swatch.name.toLowerCase()),
    )
    return colorInProductName?.name ?? ''
  })
  const [selectedSize, setSelectedSize] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false)
  const [wishlistError, setWishlistError] = useState('')
  const [purchaseMessage, setPurchaseMessage] = useState('')
  const colors = product.swatches ?? []
  const isFavorite = slugs.includes(product.slug)
  const isWishlistPending = pendingSlugs.includes(product.slug)
  const variantKey =
    selectedColor && selectedSize
      ? `${selectedColor}|${selectedSize}`
      : ''
  const availableStock = variantKey
    ? (product.stockByVariant[variantKey] ?? 0)
    : null
  const quantityInCart =
    cartLines.find(
      (line) =>
        line.product.slug === product.slug &&
        line.color === selectedColor &&
        line.size === selectedSize,
    )?.quantity ?? 0
  const remainingStock =
    availableStock === null
      ? null
      : Math.max(0, availableStock - quantityInCart)
  const canPurchase =
    selectedColor !== '' &&
    selectedSize !== '' &&
    remainingStock !== null &&
    remainingStock > 0 &&
    quantity <= remainingStock
  const stockMessage = !selectedColor
    ? 'Choose a color to check availability.'
    : !selectedSize
      ? 'Choose a size to check availability.'
      : availableStock === 0
        ? 'This color and size are currently out of stock.'
        : remainingStock === 0
          ? 'You already have the available quantity of this variant in your bag.'
          : quantity > (remainingStock ?? 0)
            ? `Only ${remainingStock} more can be added in this combination.`
            : `${remainingStock} available to add — ready to ship.`
  const relatedProducts = [
    ...shopProducts.filter(
      (item) => item.category === product.category && item.slug !== product.slug,
    ),
    ...shopProducts.filter((item) => item.category !== product.category),
  ].slice(0, 4)

  async function handleWishlistToggle() {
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

  function getColorStock(color: string) {
    return product.sizes.reduce(
      (total, size) => total + (product.stockByVariant[`${color}|${size}`] ?? 0),
      0,
    )
  }

  function getSizeStock(size: string) {
    return colors.reduce(
      (total, color) =>
        total + (product.stockByVariant[`${color.name}|${size}`] ?? 0),
      0,
    )
  }

  function handlePurchase(buyNow: boolean) {
    if (!selectedColor || !selectedSize) {
      setPurchaseMessage('Please choose a color and size before continuing.')
      return
    }

    if (!availableStock) {
      setPurchaseMessage('That color and size are currently out of stock.')
      return
    }

    if (!remainingStock) {
      setPurchaseMessage('You already have the available quantity in your bag.')
      return
    }

    if (quantity > remainingStock) {
      setPurchaseMessage(`Only ${remainingStock} more are available.`)
      return
    }

    addItem(product.slug, selectedColor, selectedSize, quantity)
    setPurchaseMessage(`${quantity} added to your bag.`)

    if (buyNow) {
      navigate('/checkout')
    } else {
      openCart()
    }
  }

  return (
    <>
      <PageContainer className="pb-20 pt-7 sm:pb-28 sm:pt-10">
        <nav
          aria-label="Breadcrumb"
          className="mb-7 flex flex-wrap items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-[0.13em] text-ink-muted"
        >
          <Link
            className="transition-colors hover:text-obsidian"
            to="/"
          >
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            className="transition-colors hover:text-obsidian"
            to="/shop"
          >
            Shop
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-obsidian">{product.category}</span>
        </nav>

        <div className="grid gap-9 lg:grid-cols-[minmax(0,1.15fr)_minmax(22rem,0.85fr)] lg:gap-14 xl:gap-16">
          <ProductGallery
            description={product.description}
            images={product.gallery}
            productName={product.name}
          />

          <div className="lg:sticky lg:top-32 lg:self-start">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="font-display text-[2.45rem] font-normal leading-[1.03] tracking-[-0.045em] sm:text-5xl">
                  {product.name}
                </h1>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  {product.label && (
                    <span className="glass-chip inline-flex min-h-7 items-center rounded-full border border-border px-3 text-[0.58rem] font-semibold uppercase tracking-[0.13em]">
                      {product.label.toLowerCase() === 'new'
                        ? 'New arrival'
                        : product.label}
                    </span>
                  )}
                  {product.rating !== undefined &&
                    product.reviewCount !== undefined && (
                      <div
                        aria-label={`Rated ${product.rating} out of 5, ${product.reviewCount} reviews`}
                        className="inline-flex items-center gap-1.5 text-xs"
                      >
                        <span className="flex items-center gap-0.5 text-[#b28a52]">
                          {Array.from({ length: 5 }, (_, index) => (
                            <Star
                              aria-hidden="true"
                              className="size-3 fill-current"
                              key={index}
                              strokeWidth={1.5}
                            />
                          ))}
                        </span>
                        <span className="font-semibold">{product.rating}</span>
                        <span className="text-ink-muted">
                          ({product.reviewCount} reviews)
                        </span>
                      </div>
                    )}
                </div>
              </div>
              <button
                aria-label={`${isFavorite ? 'Remove' : 'Add'} ${product.name} ${
                  isFavorite ? 'from' : 'to'
                } wishlist`}
                aria-pressed={isFavorite}
                className="glass-icon-button mt-1 inline-flex size-11 shrink-0 items-center justify-center text-obsidian disabled:opacity-60"
                disabled={isWishlistLoading || isWishlistPending}
                onClick={() => void handleWishlistToggle()}
                type="button"
              >
                <Heart
                  aria-hidden="true"
                  fill={isFavorite ? 'currentColor' : 'none'}
                  className={isFavorite ? 'text-red-700' : ''}
                  size={19}
                  strokeWidth={1.6}
                />
              </button>
            </div>
            {wishlistError && (
              <p className="mt-2 text-xs text-red-800" role="alert">
                {wishlistError}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="text-2xl font-semibold tracking-tight">
                {formatPrice(product.priceValue)}
              </span>
              <span className="text-sm text-ink-muted line-through decoration-ink-muted/70">
                {formatPrice(product.originalPriceValue)}
              </span>
              <span className="glass-chip inline-flex min-h-7 items-center rounded-full border border-sand/30 px-2.5 text-[0.58rem] font-semibold uppercase tracking-[0.1em] text-stone">
                Save{' '}
                {Math.round(
                  (1 - product.priceValue / product.originalPriceValue) * 100,
                )}
                %
              </span>
            </div>

            <div className="mt-7 border-t border-border/80 pt-6">
              <fieldset>
                <legend className="mb-3 flex w-full items-center justify-between gap-4 text-[0.68rem] font-semibold uppercase tracking-[0.12em]">
                  <span>
                    Color
                    {selectedColor && (
                      <span className="ml-2 font-normal normal-case tracking-normal text-ink-muted">
                        — {selectedColor}
                      </span>
                    )}
                  </span>
                  <span className="font-normal tracking-normal text-ink-muted">
                    {colors.length} colors
                  </span>
                </legend>
                <div className="flex flex-wrap gap-2">
                  {colors.map((color) => {
                    const isUnavailable =
                      getColorStock(color.name) === 0 ||
                      (selectedSize !== '' &&
                        (product.stockByVariant[
                          `${color.name}|${selectedSize}`
                        ] ?? 0) === 0)

                    return (
                      <button
                        aria-label={`${color.name}${isUnavailable ? ', out of stock' : ''}`}
                        aria-pressed={selectedColor === color.name}
                        className={`glass-chip glass-color-chip group relative inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 text-xs ${
                          selectedColor === color.name
                            ? 'border-obsidian bg-white/70'
                            : 'border-border hover:border-obsidian'
                        } ${isUnavailable ? 'cursor-not-allowed opacity-45' : ''}`}
                        disabled={isUnavailable}
                        key={color.name}
                        onClick={() => {
                          setSelectedColor(color.name)
                          setPurchaseMessage('')
                        }}
                        type="button"
                      >
                        <span
                          aria-hidden="true"
                          className="size-4 rounded-full border border-obsidian/15"
                          style={{ backgroundColor: color.color }}
                        />
                        {color.name}
                      </button>
                    )
                  })}
                </div>
              </fieldset>
            </div>

            <div className="mt-6">
              <div className="mb-3 flex items-center justify-between gap-4">
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.12em]">
                  Size
                  {selectedSize && (
                    <span className="ml-2 font-normal normal-case tracking-normal text-ink-muted">
                      — {selectedSize}
                    </span>
                  )}
                </p>
                <button
                  className="inline-flex items-center gap-1.5 text-[0.65rem] font-medium text-ink-muted underline underline-offset-4 transition-colors hover:text-obsidian"
                  onClick={() => setSizeGuideOpen(true)}
                  type="button"
                >
                  <Ruler aria-hidden="true" size={14} />
                  Size guide
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const isUnavailable =
                    selectedColor !== ''
                      ? (product.stockByVariant[
                          `${selectedColor}|${size}`
                        ] ?? 0) === 0
                      : getSizeStock(size) === 0

                  return (
                    <button
                      aria-pressed={selectedSize === size}
                      className={`glass-chip inline-flex min-h-11 min-w-12 items-center justify-center rounded-full border px-3 text-xs ${
                        selectedSize === size
                          ? 'border-obsidian bg-obsidian text-ivory'
                          : 'border-border hover:border-obsidian'
                      } ${isUnavailable ? 'cursor-not-allowed opacity-40 line-through' : ''}`}
                      disabled={isUnavailable}
                      key={size}
                      onClick={() => {
                        setSelectedSize(size)
                        setPurchaseMessage('')
                      }}
                      type="button"
                    >
                      {size}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <div className="glass-panel inline-flex h-12 items-center rounded-full p-1">
                <button
                  aria-label="Decrease quantity"
                  className="glass-icon-button inline-flex size-10 items-center justify-center text-obsidian disabled:opacity-40"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  type="button"
                >
                  <Minus aria-hidden="true" size={14} />
                </button>
                <span aria-live="polite" className="min-w-9 text-center text-sm">
                  {quantity}
                </span>
                <button
                  aria-label="Increase quantity"
                  className="glass-icon-button inline-flex size-10 items-center justify-center text-obsidian disabled:opacity-40"
                  disabled={quantity >= (remainingStock ?? 99)}
                  onClick={() =>
                    setQuantity((value) =>
                      Math.min(remainingStock ?? 99, value + 1),
                    )
                  }
                  type="button"
                >
                  <Plus aria-hidden="true" size={14} />
                </button>
              </div>
              <span className="text-[0.68rem] font-medium uppercase tracking-[0.1em] text-ink-muted">
                Quantity
              </span>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-[1.2fr_1fr]">
              <button
                className="glass-button glass-button-dark inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 text-xs font-semibold uppercase tracking-[0.12em] disabled:cursor-not-allowed disabled:opacity-45"
                disabled={!canPurchase}
                onClick={() => handlePurchase(false)}
                type="button"
              >
                <ShoppingBag aria-hidden="true" size={15} strokeWidth={1.7} />
                Add to bag
              </button>
              <button
                className="glass-button glass-button-light min-h-12 rounded-full border-obsidian px-5 text-xs font-semibold uppercase tracking-[0.12em] disabled:cursor-not-allowed disabled:border-border disabled:text-ink-muted disabled:hover:bg-transparent disabled:hover:text-ink-muted"
                disabled={!canPurchase}
                onClick={() => handlePurchase(true)}
                type="button"
              >
                Buy now
              </button>
            </div>
            {purchaseMessage && (
              <p aria-live="polite" className="mt-3 text-xs text-ink-muted">
                {purchaseMessage}
              </p>
            )}

            <p
              aria-live="polite"
              className={`mt-3 text-xs ${
                availableStock === 0 ? 'text-red-700' : 'text-ink-muted'
              }`}
            >
              {stockMessage}
            </p>

            <div className="mt-6 grid gap-3 border-y border-border/80 py-4 sm:grid-cols-3">
              <div className="flex items-center gap-2.5 text-[0.65rem]">
                <ShieldCheck
                  aria-hidden="true"
                  className="shrink-0 text-stone"
                  size={17}
                  strokeWidth={1.5}
                />
                <span>
                  <span className="block font-semibold">Quality assured</span>
                  <span className="text-ink-muted">Made to last</span>
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-[0.65rem]">
                <Truck
                  aria-hidden="true"
                  className="shrink-0 text-stone"
                  size={17}
                  strokeWidth={1.5}
                />
                <span>
                  <span className="block font-semibold">Complimentary delivery</span>
                  <span className="text-ink-muted">Orders over ৳3,000</span>
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-[0.65rem]">
                <RefreshCw
                  aria-hidden="true"
                  className="shrink-0 text-stone"
                  size={16}
                  strokeWidth={1.5}
                />
                <span>
                  <span className="block font-semibold">Easy returns</span>
                  <span className="text-ink-muted">Within 7 days</span>
                </span>
              </div>
            </div>

            <div className="mt-7 border-y border-border">
              <details className="border-b border-border">
                <summary className="cursor-pointer list-none py-4 text-xs font-semibold uppercase tracking-[0.12em]">
                  Product details
                </summary>
                <div className="grid grid-cols-2 gap-3 pb-4 text-xs">
                  <span className="text-ink-muted">Material</span>
                  <span>{product.material}</span>
                  <span className="text-ink-muted">Fit</span>
                  <span>{product.fit}</span>
                  <span className="text-ink-muted">Care</span>
                  <span>Follow care label instructions</span>
                </div>
              </details>
              <details className="border-b border-border">
                <summary className="cursor-pointer list-none py-4 text-xs font-semibold uppercase tracking-[0.12em]">
                  Shipping
                </summary>
                <p className="pb-4 text-xs leading-6 text-ink-muted">
                  Complimentary delivery on orders over ৳3,000. Orders are
                  prepared with care and delivered across Bangladesh.
                </p>
              </details>
              <details>
                <summary className="cursor-pointer list-none py-4 text-xs font-semibold uppercase tracking-[0.12em]">
                  Returns
                </summary>
                <p className="pb-4 text-xs leading-6 text-ink-muted">
                  Changed your mind? Request an easy return within 7 days of
                  receiving your order.
                </p>
              </details>
            </div>
          </div>
        </div>

        <section
          aria-labelledby="related-products-title"
          className="mt-20 border-t border-border pt-14 sm:mt-28 sm:pt-16"
        >
          <div className="mb-7 flex items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-ink-muted">
                The considered edit
              </p>
              <SectionTitle id="related-products-title">
                You may also like
              </SectionTitle>
            </div>
            <Link
              className="group inline-flex items-center gap-2 text-[0.65rem] font-semibold uppercase tracking-[0.1em]"
              to="/shop"
            >
              Shop all
              <ArrowRight
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-1"
                size={15}
              />
            </Link>
          </div>
          <ProductGrid products={relatedProducts} />
        </section>
      </PageContainer>

      <SizeGuideModal
        category={product.category}
        isOpen={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        sizes={product.sizes}
      />
    </>
  )
}

export function ProductPage() {
  const { slug } = useParams()
  const product = productDetails.find((item) => item.slug === slug)

  if (!product) return <NotFoundPage />

  return <ProductDetailContent key={product.slug} product={product} />
}
