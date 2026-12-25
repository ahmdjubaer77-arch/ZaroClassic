import { apiBaseUrl } from './env'

export type AdminIdentity = {
  id: string
  name: string
  email: string
  role: 'owner' | 'admin' | 'editor'
  permissions: string[]
}

export type AdminProduct = {
  _id: string
  name: string
  slug: string
  description: string
  price: number
  discountPrice?: number | null
  images: string[]
  imageAssets: Array<{ url: string; publicId: string }>
  category?: { _id?: string; name: string; slug: string } | null
  isActive: boolean
  isFeatured?: boolean
  variants: Array<{
    sku: string
    color: { name: string; hex?: string }
    size: string
    stock: number
  }>
  createdAt: string
}

export type AdminOrder = {
  _id: string
  orderNumber: string
  trackingNumber: string
  customer: {
    name: string
    phone: string
    email?: string
    address?: {
      line1?: string
      line2?: string
      city?: string
      region?: string
      postalCode?: string
      country?: string
    }
  }
  items?: Array<{
    name: string
    sku: string
    color: string
    size: string
    quantity: number
    unitPrice: number
    lineTotal: number
  }>
  subtotal?: number
  shippingFee?: number
  status: string
  total: number
  createdAt: string
  paymentMethod?: string
  paymentStatus?: string
  notes?: string
  statusHistory?: Array<{ status: string; note: string; changedAt: string }>
  shippingZone?: { name: string; code: string }
  estimatedDelivery?: { from: string; to: string }
}

export type AdminCategory = {
  _id: string
  name: string
  slug: string
  description?: string
  image?: string
  isActive: boolean
  isFeatured?: boolean
  sortOrder?: number
  parent?: string | null
}

export type AdminCustomer = {
  _id: string
  name: string
  email: string
  phone?: string
  isActive: boolean
  createdAt: string
}

export type AdminCoupon = {
  _id: string
  code: string
  discountType: 'percentage' | 'fixed'
  value: number
  minimumOrderAmount: number
  maximumDiscount: number | null
  startsAt: string | null
  expiresAt: string | null
  usageLimit: number | null
  usageCount: number
  isActive: boolean
  createdAt: string
}

export type AdminReview = {
  _id: string
  product: { name: string; slug: string } | null
  user: { name: string } | null
  rating: number
  title: string
  body: string
  isVerifiedPurchase: boolean
  status: 'pending' | 'approved' | 'rejected'
  createdAt: string
}

export type AdminBanner = {
  _id: string
  title: string
  subtitle: string
  image: string
  placement: string
  startsAt: string | null
  endsAt: string | null
  sortOrder: number
  isActive: boolean
  createdAt: string
}

export type ShippingSettings = {
  currency: string
  freeShippingThreshold: number | null
  shippingZones: Array<{
    code: string
    name: string
    cities: string[]
    deliveryFee: number | null
    estimatedMinDays: number
    estimatedMaxDays: number
    isFallback: boolean
    isActive: boolean
  }>
}

export type AdminPageResult<T> = {
  data: T[]
  meta: { page: number; limit: number; total: number; pages: number }
}

export type AdminAnalytics = {
  summary: {
    revenue: number
    orders: number
    customers: number
    products: number
    averageOrderValue: number
  }
  monthlySales: Array<{
    month: string
    revenue: number
    orders: number
  }>
  bestSellingProducts: Array<{
    productId: string | null
    name: string
    category: string
    unitsSold: number
    revenue: number
    orderCount: number
  }>
  categoryPerformance: Array<{
    category: string
    unitsSold: number
    revenue: number
    orderCount: number
  }>
  lowStockProducts: Array<{
    productId: string
    name: string
    isActive: boolean
    variants: Array<{
      sku: string
      size: string
      color: string
      stock: number
    }>
  }>
  lowStockThreshold: number
}

type ApiEnvelope<T> = {
  success: boolean
  data?: T
  meta?: { page: number; limit: number; total: number; pages: number }
  error?: { message?: string }
}

const apiRoot = apiBaseUrl.replace(/\/api\/v1\/?$/, '/api').replace(/\/$/, '')

export class AdminApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'AdminApiError'
    this.status = status
  }
}

async function requestEnvelope<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
    body?: unknown
  } = {},
): Promise<ApiEnvelope<T>> {
  const method = options.method ?? 'GET'
  const headers: Record<string, string> = {}
  let body: BodyInit | undefined

  if (options.body !== undefined) {
    if (options.body instanceof FormData) {
      body = options.body
    } else {
      headers['Content-Type'] = 'application/json'
      body = JSON.stringify(options.body)
    }
  }
  if (method !== 'GET') {
    const csrfCookie = document.cookie
      .split('; ')
      .find((cookie) => cookie.startsWith('zc_admin_csrf='))
      ?.slice('zc_admin_csrf='.length)
    if (csrfCookie) headers['X-CSRF-Token'] = decodeURIComponent(csrfCookie)
  }

  const response = await fetch(`${apiRoot}${path}`, {
    method,
    credentials: 'include',
    headers,
    ...(body !== undefined ? { body } : {}),
  })
  const result = (await response.json()) as ApiEnvelope<T>
  if (!response.ok || !result.success) {
    throw new AdminApiError(
      result.error?.message || 'The admin request could not be completed.',
      response.status,
    )
  }
  return result
}

export async function adminRequest<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
    body?: unknown
  } = {},
): Promise<T> {
  const result = await requestEnvelope<T>(path, options)
  return result.data as T
}

async function adminPageRequest<T>(path: string) {
  const result = await requestEnvelope<T[]>(path)
  return {
    data: result.data ?? [],
    meta: result.meta ?? { page: 1, limit: 0, total: 0, pages: 0 },
  }
}

export function getAdminIdentity() {
  return adminRequest<{ admin: AdminIdentity }>('/admin/auth/me').then(
    (result) => result.admin,
  )
}

export function loginAdmin(email: string, password: string) {
  return adminRequest<{ admin: AdminIdentity }>('/admin/auth/login', {
    method: 'POST',
    body: { email, password },
  }).then((result) => result.admin)
}

export function logoutAdmin() {
  return adminRequest<null>('/admin/auth/logout', {
    method: 'POST',
    body: {},
  })
}

export function getAdminProducts(query = '') {
  const params = new URLSearchParams({ page: '1', limit: '100', status: 'all' })
  if (query.trim()) params.set('q', query.trim())
  return adminPageRequest<AdminProduct>(`/admin/products?${params.toString()}`)
}

export function getAdminOrders(query = '', status = '') {
  const params = new URLSearchParams({ page: '1', limit: '100' })
  if (query.trim()) params.set('q', query.trim())
  if (status) params.set('status', status)
  return adminPageRequest<AdminOrder>(`/admin/orders?${params.toString()}`)
}

export function getAdminAnalytics(from: string, to: string) {
  const params = new URLSearchParams({ from, to })
  return adminRequest<AdminAnalytics>(`/admin/analytics?${params.toString()}`)
}

export function getAdminOrder(id: string) {
  return adminRequest<AdminOrder>(`/admin/orders/${encodeURIComponent(id)}`)
}

export async function downloadAdminInvoice(id: string, orderNumber: string) {
  const response = await fetch(
    `${apiRoot}/admin/orders/${encodeURIComponent(id)}/invoice`,
    { credentials: 'include' },
  )
  if (!response.ok) {
    let message = 'Invoice could not be generated.'
    try {
      const result = (await response.json()) as ApiEnvelope<unknown>
      message = result.error?.message || message
    } catch {
      message = 'Invoice could not be generated.'
    }
    throw new AdminApiError(message, response.status)
  }
  const invoice = await response.blob()
  const url = URL.createObjectURL(invoice)
  const link = document.createElement('a')
  link.href = url
  link.download = `invoice-${orderNumber}.html`
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 30000)
}

export function getAdminCategories() {
  return adminPageRequest<AdminCategory>('/admin/categories?page=1&limit=100')
}

export function createAdminCategory(body: Record<string, unknown>) {
  return adminRequest<AdminCategory>('/admin/categories', {
    method: 'POST',
    body,
  })
}

export function updateAdminCategory(
  id: string,
  body: Record<string, unknown>,
) {
  return adminRequest<AdminCategory>(
    `/admin/categories/${encodeURIComponent(id)}`,
    { method: 'PUT', body },
  )
}

export function setAdminCategoryActive(id: string, isActive: boolean) {
  return adminRequest<AdminCategory>(
    `/admin/categories/${encodeURIComponent(id)}/status`,
    { method: 'PATCH', body: { isActive } },
  )
}

export function getAdminCustomers(query = '') {
  const params = new URLSearchParams({ page: '1', limit: '100' })
  if (query.trim()) params.set('q', query.trim())
  return adminPageRequest<AdminCustomer>(`/admin/customers?${params.toString()}`)
}

export function getAdminCoupons(query = '') {
  const params = new URLSearchParams({ page: '1', limit: '100' })
  if (query.trim()) params.set('q', query.trim())
  return adminPageRequest<AdminCoupon>(`/admin/coupons?${params.toString()}`)
}

export function getAdminReviews(status = '') {
  const params = new URLSearchParams({ page: '1', limit: '100' })
  if (status) params.set('status', status)
  return adminPageRequest<AdminReview>(`/admin/reviews?${params.toString()}`)
}

export function setAdminReviewStatus(
  id: string,
  status: AdminReview['status'],
) {
  return adminRequest<AdminReview>(
    `/admin/reviews/${encodeURIComponent(id)}/status`,
    { method: 'PATCH', body: { status } },
  )
}

export function getAdminBanners() {
  return adminPageRequest<AdminBanner>('/admin/banners?page=1&limit=100')
}

export function getShippingSettings() {
  return adminRequest<ShippingSettings>('/admin/settings/shipping')
}

export function saveShippingSettings(shippingZones: ShippingSettings['shippingZones']) {
  return adminRequest<ShippingSettings>('/admin/settings/shipping', {
    method: 'PUT',
    body: { shippingZones },
  })
}

export function setProductActive(id: string, isActive: boolean) {
  return adminRequest<AdminProduct>(`/admin/products/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: { isActive },
  })
}

export function saveAdminProduct(
  id: string | null,
  body: Record<string, unknown>,
) {
  return adminRequest<AdminProduct>(
    id ? `/admin/products/${encodeURIComponent(id)}` : '/admin/products',
    { method: id ? 'PUT' : 'POST', body },
  )
}

export function archiveAdminProduct(id: string) {
  return adminRequest<AdminProduct>(
    `/admin/products/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
  )
}

export function uploadAdminProductImages(files: File[]) {
  const formData = new FormData()
  files.forEach((file) => formData.append('images', file))
  return adminRequest<Array<{ url: string; publicId: string }>>(
    '/admin/products/images',
    { method: 'POST', body: formData },
  )
}

export function removeUnattachedAdminImage(publicId: string) {
  return adminRequest<{ publicId: string; deleted: boolean }>(
    '/admin/products/images',
    { method: 'DELETE', body: { publicId } },
  )
}

export function setAdminOrderStatus(id: string, status: string) {
  return adminRequest<AdminOrder>(`/admin/orders/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: { status },
  })
}

export type InventoryAdjustment = {
  _id: string
  sku: string
  delta: number
  previousStock: number
  newStock: number
  reason: string
  actor: { name: string; role: string } | null
  createdAt: string
}

export function getInventoryAdjustments(productId: string, sku: string) {
  const params = new URLSearchParams({
    productId,
    sku,
    page: '1',
    limit: '50',
  })
  return adminPageRequest<InventoryAdjustment>(
    `/admin/inventory/adjustments?${params.toString()}`,
  )
}

export function adjustInventory(
  productId: string,
  sku: string,
  change: number,
  reason: string,
) {
  return adminRequest<{
    productId: string
    sku: string
    previousStock: number
    newStock: number
  }>(
    `/admin/inventory/${encodeURIComponent(productId)}/variants/${encodeURIComponent(sku)}`,
    { method: 'PATCH', body: { change, reason } },
  )
}
