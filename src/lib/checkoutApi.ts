import { apiBaseUrl } from './env'

export type CheckoutItemInput = {
  productSlug: string
  color: string
  size: string
  quantity: number
}

export type CheckoutOrderItem = {
  name: string
  slug: string
  image: string
  sku: string
  color: string
  size: string
  unitPrice: number
  quantity: number
  lineTotal: number
}

export type CheckoutQuote = {
  items: CheckoutOrderItem[]
  subtotal: number
  shippingFee: number
  total: number
  shippingZone: {
    code: string
    name: string
  }
  estimatedDelivery: {
    from: string
    to: string
  }
}

export type CheckoutOrder = CheckoutQuote & {
  orderNumber: string
  trackingNumber: string
  customer: {
    name: string
    phone: string
    email?: string
    address: {
      line1: string
      city: string
      country: string
    }
  }
  paymentMethod: 'cash_on_delivery'
  paymentStatus: string
  status: string
  statusHistory: Array<{
    status: string
    note: string
    actorType: string
    changedAt: string
  }>
  createdAt: string
}

export type OrderTracking = {
  orderNumber: string
  trackingNumber: string
  status: string
  statusHistory: Array<{
    status: string
    note: string
    actorType: string
    changedAt: string
  }>
  shippingZone: {
    code: string
    name: string
  }
  estimatedDelivery: {
    from: string
    to: string
  }
  createdAt: string
}

type ApiResult<T> = {
  success: boolean
  data?: T
  error?: { message?: string }
}

const apiRoot = apiBaseUrl.replace(/\/api\/v1\/?$/, '/api').replace(/\/$/, '')

async function postJson<T>(
  path: string,
  body: Record<string, unknown>,
): Promise<T> {
  const csrfCookie = document.cookie
    .split('; ')
    .find((cookie) => cookie.startsWith('zc_customer_csrf='))
    ?.slice('zc_customer_csrf='.length)
  const response = await fetch(`${apiRoot}${path}`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(csrfCookie ? { 'X-CSRF-Token': decodeURIComponent(csrfCookie) } : {}),
    },
    body: JSON.stringify(body),
  })
  const result = (await response.json()) as ApiResult<T>

  if (!response.ok || !result.success || !result.data) {
    throw new Error(result.error?.message || 'The checkout request could not be completed.')
  }

  return result.data
}

export function requestCheckoutQuote(items: CheckoutItemInput[], city: string) {
  return postJson<CheckoutQuote>('/checkout/quote', { items, city })
}

export function submitCheckoutOrder(body: {
  items: CheckoutItemInput[]
  customer: {
    name: string
    phone: string
    email?: string
    city: string
    address: string
  }
  notes: string
  paymentMethod: 'cash_on_delivery'
  idempotencyKey: string
}) {
  return postJson<CheckoutOrder>('/orders', body)
}

export function trackCustomerOrder(trackingNumber: string, phone: string) {
  return postJson<OrderTracking>('/tracking', { trackingNumber, phone })
}

export function getCheckoutErrorMessage(error: unknown) {
  if (error instanceof TypeError) {
    return 'Cannot reach checkout. Check that the backend and MongoDB connection are running.'
  }
  return error instanceof Error
    ? error.message
    : 'Checkout failed. Please review your details and try again.'
}
