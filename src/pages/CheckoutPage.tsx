import { ArrowLeft, ArrowRight, LoaderCircle, ShieldCheck } from 'lucide-react'
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PageContainer } from '../components/layout/PageContainer'
import { useCartCount } from '../context/useCartCount'
import { formatPrice } from '../lib/formatPrice'
import {
  getCheckoutErrorMessage,
  requestCheckoutQuote,
  submitCheckoutOrder,
  type CheckoutItemInput,
  type CheckoutOrder,
  type CheckoutQuote,
} from '../lib/checkoutApi'

function createIdempotencyKey() {
  return crypto.randomUUID()
}

export function CheckoutPage() {
  const navigate = useNavigate()
  const { cartLines, clearCart } = useCartCount()
  const items = useMemo<CheckoutItemInput[]>(
    () =>
      cartLines.map(({ productSlug, color, size, quantity }) => ({
        productSlug,
        color,
        size,
        quantity,
      })),
    [cartLines],
  )
  const itemKey = JSON.stringify(items)
  const [deliveryCity, setDeliveryCity] = useState('')
  const quoteKey = JSON.stringify({ itemKey, city: deliveryCity.trim() })
  const [quoteState, setQuoteState] = useState<{
    key: string
    quote: CheckoutQuote
  } | null>(null)
  const [quoteErrorState, setQuoteErrorState] = useState<{
    key: string
    message: string
  } | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [idempotencyKey, setIdempotencyKey] = useState(createIdempotencyKey)
  const quote = quoteState?.key === quoteKey ? quoteState.quote : null
  const quoteError =
    quoteErrorState?.key === quoteKey ? quoteErrorState.message : ''
  const isQuoting =
    items.length > 0 && Boolean(deliveryCity.trim()) && !quote && !quoteError

  useEffect(() => {
    let active = true
    const checkoutItems = JSON.parse(itemKey) as CheckoutItemInput[]
    const city = deliveryCity.trim()
    if (checkoutItems.length === 0 || !city) {
      return () => {
        active = false
      }
    }

    requestCheckoutQuote(checkoutItems, city)
      .then((result) => {
        if (active) {
          setQuoteState({ key: quoteKey, quote: result })
          setQuoteErrorState(null)
        }
      })
      .catch((caughtError: unknown) => {
        if (active) {
          setQuoteErrorState({
            key: quoteKey,
            message: getCheckoutErrorMessage(caughtError),
          })
        }
      })

    return () => {
      active = false
    }
  }, [itemKey, quoteKey, deliveryCity])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting || !quote) return

    const form = event.currentTarget
    const formData = new FormData(form)
    const name = String(formData.get('fullName') ?? '').trim()
    const phone = String(formData.get('phone') ?? '').trim()
    const email = String(formData.get('email') ?? '').trim()
    const city = String(formData.get('city') ?? '').trim()
    const address = String(formData.get('address') ?? '').trim()
    const notes = String(formData.get('notes') ?? '').trim()

    setIsSubmitting(true)
    setError('')
    try {
      const order: CheckoutOrder = await submitCheckoutOrder({
        items,
        customer: { name, phone, ...(email ? { email } : {}), city, address },
        notes,
        paymentMethod: 'cash_on_delivery',
        idempotencyKey,
      })
      clearCart()
      navigate('/order-confirmation', {
        replace: true,
        state: { order },
      })
    } catch (caughtError) {
      setError(getCheckoutErrorMessage(caughtError))
    } finally {
      setIsSubmitting(false)
    }
  }

  if (cartLines.length === 0) {
    return (
      <PageContainer className="py-16 sm:py-24">
        <p className="mb-3 text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-ink-muted">
          ZaroClassic &nbsp; / &nbsp; Checkout
        </p>
        <h1 className="font-display text-5xl font-normal tracking-[-0.045em]">
          Your bag is empty.
        </h1>
        <Link
          className="mt-8 inline-flex items-center gap-2 text-sm underline underline-offset-4"
          to="/shop"
        >
          <ArrowLeft aria-hidden="true" size={15} />
          Return to shop
        </Link>
      </PageContainer>
    )
  }

  return (
    <PageContainer className="py-12 sm:py-16 lg:py-20">
      <p className="mb-3 text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-ink-muted">
        ZaroClassic &nbsp; / &nbsp; Secure checkout
      </p>
      <h1 className="border-b border-border pb-7 font-display text-5xl font-normal tracking-[-0.045em] sm:text-6xl">
        Delivery details
      </h1>

      <div className="grid gap-10 pt-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
        <form className="space-y-8" onChange={() => {
          setIdempotencyKey(createIdempotencyKey())
          setError('')
        }} onSubmit={handleSubmit}>
          <section aria-labelledby="delivery-title">
            <h2 className="font-display text-2xl" id="delivery-title">
              Contact & delivery
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="checkout-field sm:col-span-2">
                <span>Full name</span>
                <input
                  autoComplete="name"
                  maxLength={100}
                  name="fullName"
                  placeholder="Your full name"
                  required
                />
              </label>
              <label className="checkout-field">
                <span>Phone number</span>
                <input
                  autoComplete="tel"
                  maxLength={30}
                  name="phone"
                  pattern="[+0-9() .-]{7,30}"
                  placeholder="+880 1XXXXXXXXX"
                  required
                  title="Enter a valid phone number."
                  type="tel"
                />
              </label>
              <label className="checkout-field">
                <span>Email <em>(optional)</em></span>
                <input
                  autoComplete="email"
                  maxLength={254}
                  name="email"
                  placeholder="you@example.com"
                  type="email"
                />
              </label>
              <label className="checkout-field sm:col-span-2">
                <span>District / city</span>
                <input
                  autoComplete="address-level2"
                  onChange={(event) => setDeliveryCity(event.currentTarget.value)}
                  maxLength={100}
                  name="city"
                  placeholder="District or city"
                  required
                  value={deliveryCity}
                />
              </label>
              <label className="checkout-field sm:col-span-2">
                <span>Full delivery address</span>
                <textarea
                  autoComplete="street-address"
                  maxLength={300}
                  name="address"
                  placeholder="House, road, area and any delivery directions"
                  required
                  rows={4}
                />
              </label>
              <label className="checkout-field sm:col-span-2">
                <span>Order notes <em>(optional)</em></span>
                <textarea
                  maxLength={2000}
                  name="notes"
                  placeholder="Anything we should know about your delivery?"
                  rows={3}
                />
              </label>
            </div>
          </section>

          <section aria-labelledby="payment-title" className="border-t border-border pt-7">
            <h2 className="font-display text-2xl" id="payment-title">
              Payment
            </h2>
            <label className="mt-4 flex cursor-pointer items-start gap-3 border border-border p-4">
              <input
                defaultChecked
                name="paymentMethod"
                type="radio"
                value="cash_on_delivery"
              />
              <span>
                <span className="block text-sm font-medium">Cash on delivery</span>
                <span className="mt-1 block text-xs leading-5 text-ink-muted">
                  Pay when your order arrives.
                </span>
              </span>
            </label>
          </section>

          {error && (
            <p aria-live="polite" className="checkout-message checkout-message-error" role="alert">
              {error}
            </p>
          )}

          <button
            className="glass-button glass-button-dark flex min-h-12 w-full items-center justify-center px-5 text-xs font-semibold uppercase tracking-[0.12em] disabled:cursor-wait disabled:opacity-60 sm:w-auto sm:min-w-64"
            disabled={isSubmitting || isQuoting || !quote}
            type="submit"
          >
            {isSubmitting ? (
              <>
                <LoaderCircle aria-hidden="true" className="mr-2 animate-spin" size={16} />
                Placing order…
              </>
            ) : (
              <>
                Place COD order
                <ArrowRight aria-hidden="true" className="ml-2" size={15} />
              </>
            )}
          </button>
        </form>

        <aside className="glass-panel h-fit rounded-3xl p-5 sm:p-7 lg:sticky lg:top-32">
          <h2 className="font-display text-2xl">Order summary</h2>
          {quoteError ? (
            <p aria-live="polite" className="checkout-message checkout-message-error mt-5" role="alert">
              {quoteError}
            </p>
          ) : !deliveryCity.trim() ? (
            <p className="mt-5 text-sm text-ink-muted">
              Enter your district/city to calculate delivery charges.
            </p>
          ) : isQuoting && !quote ? (
            <p className="mt-5 inline-flex items-center gap-2 text-sm text-ink-muted">
              <LoaderCircle aria-hidden="true" className="animate-spin" size={16} />
              Checking current prices and stock…
            </p>
          ) : quote ? (
            <>
              <ul className="mt-5 divide-y divide-border">
                {quote.items.map((item, index) => (
                  <li
                    className="flex items-start justify-between gap-3 py-3 text-xs"
                    key={`${item.sku}-${index}`}
                  >
                    <span className="min-w-0">
                      <span className="block font-medium">{item.name}</span>
                      <span className="mt-1 block text-ink-muted">
                        {item.color} / {item.size} · Qty {item.quantity}
                      </span>
                    </span>
                    <span className="shrink-0 font-medium">
                      {formatPrice(item.lineTotal)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex justify-between border-t border-border pt-4 text-sm">
                <span className="text-ink-muted">Subtotal</span>
                <span className="font-medium">{formatPrice(quote.subtotal)}</span>
              </div>
              <div className="mt-3 flex justify-between text-sm">
                <span className="text-ink-muted">
                  Shipping · {quote.shippingZone.name}
                </span>
                <span className="font-medium">
                  {quote.shippingFee === 0 ? 'Free' : formatPrice(quote.shippingFee)}
                </span>
              </div>
              <div className="mt-4 flex justify-between border-t border-border pt-4 text-base">
                <span className="font-medium">Total</span>
                <span className="font-semibold">{formatPrice(quote.total)}</span>
              </div>
              <p className="mt-4 inline-flex items-center gap-2 text-[0.68rem] leading-5 text-ink-muted">
                <ShieldCheck aria-hidden="true" size={15} />
                Final prices and stock are confirmed by the server when placing your order.
              </p>
              <p className="mt-2 text-[0.68rem] text-ink-muted">
                Estimated delivery: {new Date(quote.estimatedDelivery.from).toLocaleDateString()}–{new Date(quote.estimatedDelivery.to).toLocaleDateString()}
              </p>
            </>
          ) : null}
          <Link
            className="mt-6 inline-flex items-center gap-2 text-xs underline underline-offset-4"
            to="/cart"
          >
            <ArrowLeft aria-hidden="true" size={14} />
            Back to your bag
          </Link>
        </aside>
      </div>
    </PageContainer>
  )
}
