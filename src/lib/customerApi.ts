import { apiBaseUrl } from './env'

export type CustomerAddress = {
  _id?: string
  label?: string
  recipientName: string
  phone: string
  line1: string
  line2?: string
  city: string
  region?: string
  postalCode?: string
  country: string
  isDefault?: boolean
}

export type CustomerProfile = {
  id: string
  name: string
  email: string
  phone: string
  addresses: CustomerAddress[]
  profileImage: { url: string; publicId?: string } | null
  emailVerifiedAt: string | null
  createdAt: string
  updatedAt: string
}

export type CustomerOrder = {
  orderNumber: string
  trackingNumber: string
  status: string
  paymentStatus: string
  paymentMethod: string
  total: number
  createdAt: string
  items: Array<{
    name: string
    image: string
    color: string
    size: string
    quantity: number
  }>
}

export type CustomerWishlistProduct = {
  id: string
  name: string
  slug: string
  price: number
  discountPrice: number | null
  image: string
}

type ApiEnvelope<T> = {
  success: boolean
  data?: T
  error?: { message?: string }
}

const apiRoot = apiBaseUrl.replace(/\/api\/v1\/?$/, '/api').replace(/\/$/, '')

function normalizeProfile(profile: CustomerProfile) {
  const imageUrl = profile.profileImage?.url
  if (!imageUrl?.startsWith('/')) return profile
  return {
    ...profile,
    profileImage: {
      ...profile.profileImage,
      url: `${apiRoot}${imageUrl}`,
    },
  }
}

function notifyCustomerProfileUpdated(profile: CustomerProfile) {
  const normalizedProfile = normalizeProfile(profile)
  window.dispatchEvent(new Event('customer-profile-updated'))
  return normalizedProfile
}

export class CustomerApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'CustomerApiError'
    this.status = status
  }
}

async function customerRequest<T>(
  path: string,
  options: {
    method?: 'GET' | 'PATCH' | 'POST' | 'DELETE'
    body?: Record<string, unknown> | FormData
  } = {},
) {
  const method = options.method ?? 'GET'
  const headers: Record<string, string> = {}
  let body: BodyInit | undefined

  if (options.body instanceof FormData) {
    body = options.body
  } else if (options.body) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(options.body)
  }
  if (method !== 'GET') {
    const csrfCookie = document.cookie
      .split('; ')
      .find((cookie) => cookie.startsWith('zc_customer_csrf='))
      ?.slice('zc_customer_csrf='.length)
    if (csrfCookie) headers['X-CSRF-Token'] = decodeURIComponent(csrfCookie)
  }

  const response = await fetch(`${apiRoot}${path}`, {
    method,
    credentials: 'include',
    headers,
    ...(body !== undefined ? { body } : {}),
  })
  const result = (await response.json()) as ApiEnvelope<T>
  if (!response.ok || !result.success || result.data === undefined) {
    throw new CustomerApiError(
      result.error?.message || 'The account request could not be completed.',
      response.status,
    )
  }
  return result.data
}

export function getCustomerProfile() {
  return customerRequest<{ user: CustomerProfile }>('/customer/profile').then(
    (result) => normalizeProfile(result.user),
  )
}

export function updateCustomerProfile(profile: {
  name: string
  email: string
  phone: string
  addresses: CustomerAddress[]
}) {
  return customerRequest<{ user: CustomerProfile }>('/customer/profile', {
    method: 'PATCH',
    body: profile,
  }).then((result) => notifyCustomerProfileUpdated(result.user))
}

export function uploadCustomerProfileImage(file: File) {
  const formData = new FormData()
  formData.append('image', file)
  return customerRequest<{ user: CustomerProfile }>('/customer/profile/image', {
    method: 'POST',
    body: formData,
  }).then((result) => notifyCustomerProfileUpdated(result.user))
}

export function removeCustomerProfileImage() {
  return customerRequest<{ user: CustomerProfile }>('/customer/profile/image', {
    method: 'DELETE',
  }).then((result) => notifyCustomerProfileUpdated(result.user))
}

export function getCustomerOrders() {
  return customerRequest<CustomerOrder[]>('/customer/orders')
}

export function cancelCustomerOrder(orderNumber: string) {
  return customerRequest<CustomerOrder>(
    `/customer/orders/${encodeURIComponent(orderNumber)}/cancel`,
    { method: 'POST' },
  )
}

export function getCustomerWishlist() {
  return customerRequest<{ products: CustomerWishlistProduct[] }>(
    '/customer/wishlist',
  ).then((result) => result.products)
}

export function addCustomerWishlistItem(slug: string) {
  return customerRequest<{ slugs: string[] }>(
    `/customer/wishlist/${encodeURIComponent(slug)}`,
    { method: 'POST' },
  )
}

export function removeCustomerWishlistItem(slug: string) {
  return customerRequest<{ slugs: string[] }>(
    `/customer/wishlist/${encodeURIComponent(slug)}`,
    { method: 'DELETE' },
  )
}

export function changeCustomerPassword(currentPassword: string, newPassword: string) {
  return customerRequest<{ message: string }>('/auth/password/change', {
    method: 'POST',
    body: { currentPassword, newPassword },
  })
}

export function logoutCustomer() {
  return customerRequest<null>('/auth/logout', { method: 'POST' })
}
