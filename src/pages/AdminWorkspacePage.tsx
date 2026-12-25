import {
  BarChart3,
  Boxes,
  CalendarDays,
  Check,
  ChevronDown,
  ClipboardList,
  CircleDollarSign,
  Download,
  Eye,
  LoaderCircle,
  Package,
  Pencil,
  Plus,
  Trash2,
  Users,
} from 'lucide-react'
import { useCallback, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { useOutletContext } from 'react-router-dom'
import {
  AdminError,
  AdminLoading,
  AdminModuleUnavailable,
  AdminPageHeader,
  AdminSearch,
  AdminTable,
  AdminStatCard,
  AdminStatusBadge,
  type AdminColumn,
} from '../components/admin/AdminPrimitives'
import { Input } from '../components/ui/Input'
import { useAdminResource } from '../hooks/useAdminResource'
import { useStoreCatalog } from '../context/useStoreCatalog'
import {
  getAdminAnalytics,
  getAdminCategories,
  getAdminBanners,
  getAdminCoupons,
  getAdminCustomers,
  getAdminOrders,
  getAdminProducts,
  getAdminReviews,
  getShippingSettings,
  saveShippingSettings,
  setAdminOrderStatus,
  setAdminCategoryActive,
  setProductActive,
  setAdminReviewStatus,
  type AdminBanner,
  type AdminAnalytics,
  type AdminCategory,
  type AdminCoupon,
  type AdminCustomer,
  type AdminOrder,
  type AdminProduct,
  type AdminReview,
  type ShippingSettings,
} from '../lib/adminApi'
import { formatPrice } from '../lib/formatPrice'
import type { AdminOutletContext } from '../components/layout/AdminLayout'
import { ProductEditorDialog } from '../components/admin/ProductEditorDialog'
import { CategoryEditorDialog } from '../components/admin/CategoryEditorDialog'
import { InventoryAdjustmentDialog } from '../components/admin/InventoryAdjustmentDialog'
import { OrderDetailsDialog } from '../components/admin/OrderDetailsDialog'

export type AdminSection =
  | 'products'
  | 'categories'
  | 'orders'
  | 'customers'
  | 'inventory'
  | 'coupons'
  | 'reviews'
  | 'banners'
  | 'analytics'
  | 'settings'

function isStoreManager(role: string) {
  return role === 'owner' || role === 'admin'
}

function dateLabel(date: string) {
  return new Date(date).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function ResourceState({
  isLoading,
  error,
  refresh,
  children,
}: {
  isLoading: boolean
  error: string
  refresh: () => void
  children: ReactNode
}) {
  if (isLoading) return <AdminLoading />
  if (error) return <AdminError message={error} onRetry={refresh} />
  return children
}

function ProductsWorkspace() {
  const { admin } = useOutletContext<AdminOutletContext>()
  const { refresh: refreshCatalog } = useStoreCatalog()
  const [search, setSearch] = useState('')
  const [appliedSearch, setAppliedSearch] = useState('')
  const [actionError, setActionError] = useState('')
  const [statusNotice, setStatusNotice] = useState('')
  const [updatingId, setUpdatingId] = useState('')
  const [editorProduct, setEditorProduct] = useState<AdminProduct | null | undefined>(undefined)
  const loadProducts = useCallback(
    () => getAdminProducts(appliedSearch),
    [appliedSearch],
  )
  const { data, error, isLoading, refresh } = useAdminResource(loadProducts)
  const loadCategories = useCallback(() => getAdminCategories(), [])
  const {
    data: categoriesResult,
    error: categoriesError,
    isLoading: isLoadingCategories,
    refresh: refreshCategories,
  } = useAdminResource(loadCategories)
  const canManageStatus = isStoreManager(admin.role)

  async function toggleProduct(product: AdminProduct) {
    setUpdatingId(product._id)
    setActionError('')
    setStatusNotice('')
    try {
      await setProductActive(product._id, !product.isActive)
      setStatusNotice(`${product.name} is now ${product.isActive ? 'inactive' : 'active'}.`)
      refresh()
      void refreshCatalog()
    } catch (caughtError) {
      setActionError(
        caughtError instanceof Error ? caughtError.message : 'Product status update failed.',
      )
    } finally {
      setUpdatingId('')
    }
  }

  const columns: AdminColumn<AdminProduct>[] = [
    {
      key: 'product',
      header: 'Product',
      render: (product) => (
        <span className="flex min-w-[180px] items-center gap-3">
          {product.images[0] ? (
            <img
              alt=""
              className="size-11 shrink-0 object-cover"
              loading="lazy"
              src={product.images[0]}
            />
          ) : (
            <span className="grid size-11 shrink-0 place-items-center bg-[#f2efe9] text-ink-muted">
              <Package aria-hidden="true" size={16} />
            </span>
          )}
          <span>
            <span className="block font-medium">{product.name}</span>
            <span className="mt-1 block text-[0.65rem] text-ink-muted">{product.slug}</span>
          </span>
        </span>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (product) =>
        typeof product.category === 'object' && product.category
          ? product.category.name
          : 'Uncategorized',
    },
    {
      key: 'price',
      header: 'Price',
      render: (product) => (
        <span>
          {formatPrice(product.discountPrice ?? product.price)}
          {product.discountPrice != null && (
            <span className="ml-1.5 text-[0.65rem] text-ink-muted line-through">
              {formatPrice(product.price)}
            </span>
          )}
        </span>
      ),
    },
    {
      key: 'stock',
      header: 'Stock',
      render: (product) => (
        <span>
          {product.variants.reduce((total, variant) => total + variant.stock, 0)} units
          <span className="ml-1 text-[0.65rem] text-ink-muted">
            / {product.variants.length} variants
          </span>
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (product) => <AdminStatusBadge status={product.isActive ? 'active' : 'inactive'} />,
    },
    {
      key: 'action',
      header: 'Action',
      className: 'text-right',
      render: (product) => (
        <span className="flex items-center justify-end gap-3">
          <button
            className="inline-flex items-center gap-1 text-[0.65rem] font-semibold underline underline-offset-4"
            onClick={() => setEditorProduct(product)}
            type="button"
          >
            <Pencil aria-hidden="true" size={12} /> Edit
          </button>
          {canManageStatus && (
            <button
              className="text-[0.65rem] text-ink-muted underline underline-offset-4 disabled:opacity-50"
              disabled={updatingId === product._id}
              onClick={() => void toggleProduct(product)}
              type="button"
            >
              {updatingId === product._id ? 'Saving…' : product.isActive ? 'Deactivate' : 'Activate'}
            </button>
          )}
        </span>
      ),
    },
  ]

  return (
    <>
      <AdminPageHeader
        description="Review product details, pricing, availability, and catalog status."
        eyebrow="Commerce / Catalog"
        title="Products"
        action={
          <button
            className="inline-flex min-h-10 items-center gap-2 bg-obsidian px-4 text-[0.66rem] font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#34332f] disabled:opacity-50"
            disabled={isLoadingCategories || Boolean(categoriesError)}
            onClick={() => setEditorProduct(null)}
            type="button"
          >
            <Plus aria-hidden="true" size={14} /> Add product
          </button>
        }
      />
      {actionError && (
        <p aria-live="polite" className="mb-4 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900" role="alert">
          {actionError}
        </p>
      )}
      {statusNotice && (
        <p aria-live="polite" className="mb-4 border border-[#d6e5d7] bg-[#edf5ed] px-4 py-3 text-sm text-[#345b3c]" role="status">
          {statusNotice}
        </p>
      )}
      {categoriesError && (
        <div className="mb-4">
          <AdminError message={categoriesError} onRetry={refreshCategories} />
        </div>
      )}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <AdminSearch
          onChange={setSearch}
          onSubmit={() => setAppliedSearch(search)}
          placeholder="Search products by name or slug"
          value={search}
        />
        <span className="text-xs text-ink-muted">
          {data?.meta.total ?? 0} products in catalog
        </span>
      </div>
      <ResourceState error={error} isLoading={isLoading} refresh={refresh}>
        {data && (
          <AdminTable
            columns={columns}
            emptyDescription="Create your first product and its variants using the secure catalog form."
            emptyTitle="No products found"
            emptyAction={
              <button
                className="admin-primary-button"
                disabled={isLoadingCategories || Boolean(categoriesError)}
                onClick={() => setEditorProduct(null)}
                type="button"
              >
                <Plus aria-hidden="true" size={16} /> Add product
              </button>
            }
            rowKey={(product) => product._id}
            rows={data.data}
          />
        )}
      </ResourceState>
      {editorProduct !== undefined && categoriesResult && (
        <ProductEditorDialog
          canArchive={canManageStatus}
          categories={categoriesResult.data}
          onClose={() => setEditorProduct(undefined)}
          onSaved={() => {
            refresh()
            void refreshCatalog()
          }}
          product={editorProduct}
        />
      )}
    </>
  )
}

function CategoriesWorkspace() {
  const { admin } = useOutletContext<AdminOutletContext>()
  const { refresh: refreshCatalog } = useStoreCatalog()
  const [editorCategory, setEditorCategory] = useState<AdminCategory | null | undefined>(undefined)
  const [updatingId, setUpdatingId] = useState('')
  const [actionError, setActionError] = useState('')
  const [statusNotice, setStatusNotice] = useState('')
  const loadCategories = useCallback(() => getAdminCategories(), [])
  const { data, error, isLoading, refresh } = useAdminResource(loadCategories)
  const canChangeStatus = isStoreManager(admin.role)

  async function toggleCategory(category: AdminCategory) {
    setUpdatingId(category._id)
    setActionError('')
    setStatusNotice('')
    try {
      await setAdminCategoryActive(category._id, !category.isActive)
      setStatusNotice(`${category.name} is now ${category.isActive ? 'inactive' : 'active'}.`)
      refresh()
      void refreshCatalog()
    } catch (caughtError) {
      setActionError(
        caughtError instanceof Error
          ? caughtError.message
          : 'Category status could not be updated.',
      )
    } finally {
      setUpdatingId('')
    }
  }

  const columns: AdminColumn<AdminCategory>[] = [
    {
      key: 'category',
      header: 'Category',
      render: (category) => (
        <span className="flex items-center gap-3">
          {category.image ? (
            <img alt="" className="size-11 object-cover" loading="lazy" src={category.image} />
          ) : (
            <span className="grid size-11 place-items-center bg-[#f2efe9] text-[0.63rem] uppercase tracking-[0.12em] text-ink-muted">
              ZC
            </span>
          )}
          <span>
            <span className="block font-medium">{category.name}</span>
            <span className="mt-1 block text-[0.65rem] text-ink-muted">/{category.slug}</span>
          </span>
        </span>
      ),
    },
    {
      key: 'description',
      header: 'Description',
      render: (category) => (
        <span className="line-clamp-2 max-w-md text-ink-muted">
          {category.description || '—'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (category) => <AdminStatusBadge status={category.isActive ? 'active' : 'inactive'} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (category) => (
        <span className="flex items-center justify-end gap-3">
          <button
            className="inline-flex items-center gap-1 text-[0.65rem] font-semibold underline underline-offset-4"
            onClick={() => setEditorCategory(category)}
            type="button"
          >
            <Pencil aria-hidden="true" size={12} /> Edit
          </button>
          {canChangeStatus && (
            <button
              className="text-[0.65rem] text-ink-muted underline underline-offset-4 disabled:opacity-50"
              disabled={updatingId === category._id}
              onClick={() => void toggleCategory(category)}
              type="button"
            >
              {updatingId === category._id
                ? 'Saving…'
                : category.isActive
                  ? 'Deactivate'
                  : 'Activate'}
            </button>
          )}
        </span>
      ),
    },
  ]

  return (
    <>
      <AdminPageHeader
        description="Create and organize storefront categories. Categories with active products cannot be deactivated."
        eyebrow="Commerce / Catalog"
        title="Categories"
        action={
          <button
            className="inline-flex min-h-10 items-center gap-2 bg-obsidian px-4 text-[0.66rem] font-semibold uppercase tracking-[0.12em] text-white"
            onClick={() => setEditorCategory(null)}
            type="button"
          >
            <Plus aria-hidden="true" size={14} /> Add category
          </button>
        }
      />
      {actionError && (
        <p aria-live="polite" className="mb-4 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900" role="alert">
          {actionError}
        </p>
      )}
      {statusNotice && (
        <p aria-live="polite" className="mb-4 border border-[#d6e5d7] bg-[#edf5ed] px-4 py-3 text-sm text-[#345b3c]" role="status">
          {statusNotice}
        </p>
      )}
      <ResourceState error={error} isLoading={isLoading} refresh={refresh}>
        {data && (
          <AdminTable
            columns={columns}
            emptyDescription="Create a category to group products in the storefront."
            emptyTitle="No categories found"
            rowKey={(category) => category._id}
            rows={data.data}
          />
        )}
      </ResourceState>
      {editorCategory !== undefined && data && (
        <CategoryEditorDialog
          categories={data.data}
          category={editorCategory}
          onClose={() => setEditorCategory(undefined)}
          onSaved={() => {
            refresh()
            void refreshCatalog()
          }}
        />
      )}
    </>
  )
}

const nextOrderStatuses: Record<string, string[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['processing', 'cancelled'],
  processing: ['shipped'],
  shipped: ['out_for_delivery', 'delivered'],
  out_for_delivery: ['delivered'],
  delivered: [],
  cancelled: [],
}

function OrdersWorkspace() {
  const { admin } = useOutletContext<AdminOutletContext>()
  const [search, setSearch] = useState('')
  const [appliedSearch, setAppliedSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [updatingId, setUpdatingId] = useState('')
  const [actionError, setActionError] = useState('')
  const [statusNotice, setStatusNotice] = useState('')
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null)
  const loadOrders = useCallback(
    () => getAdminOrders(appliedSearch, statusFilter),
    [appliedSearch, statusFilter],
  )
  const { data, error, isLoading, refresh } = useAdminResource(loadOrders)
  const canUpdate = isStoreManager(admin.role)

  async function updateStatus(order: AdminOrder, status: string) {
    setUpdatingId(order._id)
    setActionError('')
    setStatusNotice('')
    try {
      await setAdminOrderStatus(order._id, status)
      setStatusNotice(`Order ${order.orderNumber} moved to ${status.replaceAll('_', ' ')}.`)
      refresh()
    } catch (caughtError) {
      setActionError(
        caughtError instanceof Error ? caughtError.message : 'Order status update failed.',
      )
    } finally {
      setUpdatingId('')
    }
  }

  const columns: AdminColumn<AdminOrder>[] = [
    {
      key: 'order',
      header: 'Order',
      render: (order) => (
        <span>
          <span className="block font-medium">{order.orderNumber}</span>
          <span className="mt-1 block text-[0.65rem] text-ink-muted">{order.trackingNumber}</span>
        </span>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (order) => (
        <span>
          <span className="block font-medium">{order.customer.name}</span>
          <span className="mt-1 block text-[0.65rem] text-ink-muted">{order.customer.phone}</span>
        </span>
      ),
    },
    {
      key: 'date',
      header: 'Placed',
      render: (order) => dateLabel(order.createdAt),
    },
    {
      key: 'total',
      header: 'Total',
      render: (order) => formatPrice(order.total),
    },
    {
      key: 'status',
      header: 'Status',
      render: (order) =>
        canUpdate && (nextOrderStatuses[order.status] ?? []).length > 0 ? (
          <label className="flex items-center gap-2">
            <span className="sr-only">Update status for {order.orderNumber}</span>
            <select
              className="max-w-40 border border-[#e4dfd6] bg-white px-2 py-2 text-[0.65rem] capitalize outline-none focus:border-obsidian disabled:opacity-50"
              disabled={updatingId === order._id}
              onChange={(event) => {
                const nextStatus = event.currentTarget.value
                if (nextStatus) void updateStatus(order, nextStatus)
              }}
              value=""
            >
              <option value="">
                {updatingId === order._id ? 'Saving…' : order.status.replaceAll('_', ' ')}
              </option>
              {(nextOrderStatuses[order.status] ?? []).map((status) => (
                <option key={status} value={status}>
                  {status.replaceAll('_', ' ')}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <AdminStatusBadge status={order.status} />
        ),
    },
    {
        key: 'details',
        header: 'Details',
        className: 'text-right',
        render: (order) => (
          <button
            className="inline-flex items-center gap-1 text-[0.65rem] font-semibold underline underline-offset-4"
            onClick={() => setSelectedOrder(order)}
            type="button"
          >
            <Eye aria-hidden="true" size={13} /> View
          </button>
        ),
    },
  ]

  return (
    <>
      <AdminPageHeader
        description="Follow each order from confirmation through delivery. Status changes follow the store's allowed transitions."
        eyebrow="Commerce / Fulfilment"
        title="Orders"
      />
      {actionError && (
        <p aria-live="polite" className="mb-4 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900" role="alert">
          {actionError}
        </p>
      )}
      {statusNotice && (
        <p aria-live="polite" className="mb-4 border border-[#d6e5d7] bg-[#edf5ed] px-4 py-3 text-sm text-[#345b3c]" role="status">
          {statusNotice}
        </p>
      )}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <AdminSearch
          onChange={setSearch}
          onSubmit={() => setAppliedSearch(search)}
          placeholder="Order, tracking, customer or phone"
          value={search}
        />
        <label className="relative">
          <span className="sr-only">Filter orders by status</span>
          <select
            className="min-h-10 appearance-none border border-[#e4dfd6] bg-white py-2 pl-3 pr-9 text-xs capitalize outline-none focus:border-obsidian"
            onChange={(event) => setStatusFilter(event.currentTarget.value)}
            value={statusFilter}
          >
            <option value="">All statuses</option>
            {Object.keys(nextOrderStatuses).map((status) => (
              <option key={status} value={status}>
                {status.replaceAll('_', ' ')}
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted" size={13} />
        </label>
        <span className="ml-auto text-xs text-ink-muted">{data?.meta.total ?? 0} orders</span>
      </div>
      <ResourceState error={error} isLoading={isLoading} refresh={refresh}>
        {data && (
          <AdminTable
            columns={columns}
            emptyDescription="Orders placed by customers will appear here."
            emptyTitle="No orders found"
            rowKey={(order) => order._id}
            rows={data.data}
          />
        )}
      </ResourceState>
      {selectedOrder && (
        <OrderDetailsDialog
          canManage={canUpdate}
          onClose={() => setSelectedOrder(null)}
          onUpdated={refresh}
          order={selectedOrder}
        />
      )}
    </>
  )
}

function CustomersWorkspace() {
  const [search, setSearch] = useState('')
  const [appliedSearch, setAppliedSearch] = useState('')
  const loadCustomers = useCallback(
    () => getAdminCustomers(appliedSearch),
    [appliedSearch],
  )
  const { data, error, isLoading, refresh } = useAdminResource(loadCustomers)
  const columns: AdminColumn<AdminCustomer>[] = [
    { key: 'name', header: 'Customer', render: (customer) => <span className="font-medium">{customer.name}</span> },
    { key: 'email', header: 'Email', render: (customer) => customer.email },
    { key: 'phone', header: 'Phone', render: (customer) => customer.phone || '—' },
    { key: 'joined', header: 'Joined', render: (customer) => dateLabel(customer.createdAt) },
    { key: 'status', header: 'Status', render: (customer) => <AdminStatusBadge status={customer.isActive ? 'active' : 'inactive'} /> },
  ]

  return (
    <>
      <AdminPageHeader
        description="Browse registered customer accounts. Password and authentication data are never returned by this endpoint."
        eyebrow="Commerce / Relationships"
        title="Customers"
      />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <AdminSearch onChange={setSearch} onSubmit={() => setAppliedSearch(search)} placeholder="Search name, email or phone" value={search} />
        <span className="text-xs text-ink-muted">{data?.meta.total ?? 0} accounts</span>
      </div>
      <ResourceState error={error} isLoading={isLoading} refresh={refresh}>
        {data && (
          <AdminTable
            columns={columns}
            emptyDescription="Customer accounts will appear here after registration."
            emptyTitle="No customers found"
            rowKey={(customer) => customer._id}
            rows={data.data}
          />
        )}
      </ResourceState>
    </>
  )
}

type InventoryLine = {
  id: string
  productId: string
  variant: AdminProduct['variants'][number]
  product: string
  sku: string
  color: string
  size: string
  stock: number
  active: boolean
}

function InventoryWorkspace() {
  const { admin } = useOutletContext<AdminOutletContext>()
  const { refresh: refreshCatalog } = useStoreCatalog()
  const [lowOnly, setLowOnly] = useState(false)
  const [selectedVariant, setSelectedVariant] = useState<{
    product: AdminProduct
    variant: AdminProduct['variants'][number]
  } | null>(null)
  const loadProducts = useCallback(() => getAdminProducts(), [])
  const { data, error, isLoading, refresh } = useAdminResource(loadProducts)
  const inventory = useMemo(
    () =>
      (data?.data ?? []).flatMap((product) =>
        product.variants.map((variant) => ({
          id: `${product._id}-${variant.sku}`,
          productId: product._id,
          variant,
          product: product.name,
          sku: variant.sku,
          color: variant.color.name,
          size: variant.size,
          stock: variant.stock,
          active: product.isActive,
        })),
      ),
    [data],
  )
  const rows = lowOnly ? inventory.filter((item) => item.stock <= 5) : inventory
  const lowStockCount = inventory.filter((item) => item.stock <= 5).length
  const columns: AdminColumn<InventoryLine>[] = [
    { key: 'product', header: 'Product', render: (item) => <span className="font-medium">{item.product}</span> },
    { key: 'sku', header: 'SKU', render: (item) => item.sku },
    { key: 'variant', header: 'Variant', render: (item) => `${item.color} / ${item.size}` },
    {
      key: 'stock',
      header: 'Available',
      render: (item) => (
        <span className={item.stock <= 5 ? 'font-semibold text-[#9a523f]' : ''}>
          {item.stock} units
        </span>
      ),
    },
    { key: 'status', header: 'Product status', render: (item) => <AdminStatusBadge status={item.active ? 'active' : 'inactive'} /> },
    {
      key: 'history',
      header: 'History',
      className: 'text-right',
      render: (item) => (
        <button
          className="text-[0.65rem] font-semibold underline underline-offset-4"
          onClick={() => {
            const product = data?.data.find((entry) => entry._id === item.productId)
            if (product) setSelectedVariant({ product, variant: item.variant })
          }}
          type="button"
        >
          {isStoreManager(admin.role) ? 'Adjust / history' : 'View history'}
        </button>
      ),
    },
  ]

  return (
    <>
      <AdminPageHeader
        description="Stock is grouped by product variant. Low-stock variants are highlighted and can be filtered for quick action."
        eyebrow="Commerce / Operations"
        title="Inventory"
        action={
          <button
            aria-pressed={lowOnly}
            className={`min-h-10 border px-4 text-[0.65rem] font-semibold uppercase tracking-[0.12em] ${lowOnly ? 'border-obsidian bg-obsidian text-white' : 'border-border bg-white'}`}
            onClick={() => setLowOnly((current) => !current)}
            type="button"
          >
            {lowOnly ? 'Showing low stock' : 'Low stock only'}
          </button>
        }
      />
      {lowStockCount > 0 && (
        <p className="mb-4 flex items-center gap-2 border border-[#eadcb8] bg-[#faf4e5] px-4 py-3 text-xs text-[#725b2d]" role="status">
          <span className="size-2 rounded-full bg-[#b38d3b]" />
          Low-stock alert: {lowStockCount} variant{lowStockCount === 1 ? '' : 's'} have 5 or fewer units.
        </p>
      )}
      <ResourceState error={error} isLoading={isLoading} refresh={refresh}>
        {data && (
          <AdminTable
            columns={columns}
            emptyDescription="Products and their variant stock will appear here."
            emptyTitle="No inventory records"
            rowKey={(item) => item.id}
            rows={rows}
          />
        )}
      </ResourceState>
      {selectedVariant && (
        <InventoryAdjustmentDialog
          canAdjust={isStoreManager(admin.role)}
          onAdjusted={() => {
            refresh()
            void refreshCatalog()
          }}
          onClose={() => setSelectedVariant(null)}
          product={selectedVariant.product}
          variant={selectedVariant.variant}
        />
      )}
    </>
  )
}

function inputDateValue(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function defaultAnalyticsRange() {
  const today = new Date()
  return {
    from: inputDateValue(new Date(today.getFullYear(), today.getMonth() - 11, 1)),
    to: inputDateValue(today),
  }
}

function exportAnalyticsCsv(data: AdminAnalytics, from: string, to: string) {
  const rows: Array<Array<string | number>> = [
    ['ZaroClassic analytics report'],
    ['Date range', from, to],
    [],
    ['Summary'],
    ['Metric', 'Value'],
    ['Total revenue', data.summary.revenue],
    ['Total orders', data.summary.orders],
    ['Average order value', data.summary.averageOrderValue],
    ['Total customers', data.summary.customers],
    ['Total products', data.summary.products],
    [],
    ['Monthly sales'],
    ['Month', 'Revenue', 'Orders'],
    ...data.monthlySales.map((month) => [month.month, month.revenue, month.orders]),
    [],
    ['Best-selling products'],
    ['Product', 'Category', 'Units sold', 'Revenue', 'Orders'],
    ...data.bestSellingProducts.map((product) => [
      product.name,
      product.category,
      product.unitsSold,
      product.revenue,
      product.orderCount,
    ]),
    [],
    ['Category performance'],
    ['Category', 'Units sold', 'Revenue', 'Orders'],
    ...data.categoryPerformance.map((category) => [
      category.category,
      category.unitsSold,
      category.revenue,
      category.orderCount,
    ]),
    [],
    [`Low-stock products (stock at or below ${data.lowStockThreshold})`],
    ['Product', 'SKU', 'Size', 'Color', 'Stock', 'Active'],
    ...data.lowStockProducts.flatMap((product) =>
      product.variants.map((variant) => [
        product.name,
        variant.sku,
        variant.size,
        variant.color,
        variant.stock,
        product.isActive ? 'Yes' : 'No',
      ]),
    ),
  ]
  const csv = rows
    .map((row) =>
      row
        .map((value) => {
          const text = String(value)
          const safeText = /^[=+\-@]/.test(text) ? `'${text}` : text
          return `"${safeText.replaceAll('"', '""')}"`
        })
        .join(','),
    )
    .join('\r\n')
  const url = URL.createObjectURL(
    new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }),
  )
  const link = document.createElement('a')
  link.href = url
  link.download = `zaroclassic-analytics-${from}-${to}.csv`
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 30000)
}

function AnalyticsWorkspace() {
  const [filters, setFilters] = useState(defaultAnalyticsRange)
  const [appliedRange, setAppliedRange] = useState(defaultAnalyticsRange)
  const [filterError, setFilterError] = useState('')
  const loadAnalytics = useCallback(
    () => getAdminAnalytics(appliedRange.from, appliedRange.to),
    [appliedRange],
  )
  const { data, error, isLoading, refresh } = useAdminResource(loadAnalytics)
  const monthly = useMemo(() => {
    const [fromYear, fromMonth] = appliedRange.from.split('-').map(Number)
    const [toYear, toMonth] = appliedRange.to.split('-').map(Number)
    const salesByMonth = new Map(
      (data?.monthlySales ?? []).map((item) => [item.month, item]),
    )
    const result: Array<{
      key: string
      label: string
      revenue: number
      orders: number
    }> = []
    const cursor = new Date(Date.UTC(fromYear, fromMonth - 1, 1))
    const end = new Date(Date.UTC(toYear, toMonth - 1, 1))
    while (cursor <= end) {
      const key = `${cursor.getUTCFullYear()}-${String(cursor.getUTCMonth() + 1).padStart(2, '0')}`
      const sales = salesByMonth.get(key)
      result.push({
        key,
        label: cursor.toLocaleDateString(undefined, {
          month: 'short',
          year: '2-digit',
          timeZone: 'UTC',
        }),
        revenue: sales?.revenue ?? 0,
        orders: sales?.orders ?? 0,
      })
      cursor.setUTCMonth(cursor.getUTCMonth() + 1)
    }
    return result
  }, [appliedRange, data])
  const maxRevenue = Math.max(1, ...monthly.map((month) => month.revenue))

  const bestSellingColumns: AdminColumn<AdminAnalytics['bestSellingProducts'][number]>[] = [
    { key: 'product', header: 'Product', render: (product) => product.name },
    { key: 'category', header: 'Category', render: (product) => product.category },
    { key: 'units', header: 'Units sold', render: (product) => product.unitsSold.toLocaleString() },
    { key: 'revenue', header: 'Revenue', render: (product) => formatPrice(product.revenue) },
    { key: 'orders', header: 'Orders', render: (product) => product.orderCount.toLocaleString() },
  ]
  const categoryColumns: AdminColumn<AdminAnalytics['categoryPerformance'][number]>[] = [
    { key: 'category', header: 'Category', render: (category) => category.category },
    { key: 'units', header: 'Units sold', render: (category) => category.unitsSold.toLocaleString() },
    { key: 'revenue', header: 'Revenue', render: (category) => formatPrice(category.revenue) },
    { key: 'orders', header: 'Orders', render: (category) => category.orderCount.toLocaleString() },
  ]
  const lowStockColumns: AdminColumn<AdminAnalytics['lowStockProducts'][number]>[] = [
    { key: 'product', header: 'Product', render: (product) => product.name },
    {
      key: 'variants',
      header: 'Low-stock variants',
      render: (product) => (
        <ul className="space-y-1">
          {product.variants.map((variant) => (
            <li className="flex flex-wrap gap-x-2 text-[0.68rem]" key={variant.sku}>
              <span>{variant.sku}</span>
              <span className="text-ink-muted">{variant.color} / {variant.size}</span>
              <strong>{variant.stock} left</strong>
            </li>
          ))}
        </ul>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (product) => <AdminStatusBadge status={product.isActive ? 'active' : 'inactive'} />,
    },
  ]

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (filters.from > filters.to) {
      setFilterError('The start date must be on or before the end date.')
      return
    }
    setFilterError('')
    if (filters.from === appliedRange.from && filters.to === appliedRange.to) {
      refresh()
      return
    }
    setAppliedRange({ ...filters })
  }

  return (
    <>
      <AdminPageHeader
        description="Live sales and inventory reporting from your store database. Date filters apply to order metrics; customer and product totals reflect the current records."
        eyebrow="Workspace / Performance"
        title="Analytics"
        action={
          <button
            className="inline-flex min-h-10 items-center gap-2 border border-border bg-white px-4 py-2 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!data || isLoading}
            onClick={() => data && exportAnalyticsCsv(data, appliedRange.from, appliedRange.to)}
            type="button"
          >
            <Download aria-hidden="true" size={15} />
            Export CSV
          </button>
        }
      />
      <form
        className="mb-6 flex flex-wrap items-end gap-3 border border-[#e9e5dd] bg-white p-4 sm:p-5"
        onSubmit={applyFilters}
      >
        <label className="grid gap-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-ink-muted">
          From
          <input
            className="min-h-10 border border-[#e4dfd6] bg-white px-3 text-xs font-normal tracking-normal text-obsidian"
            max={filters.to}
            onChange={(event) => setFilters((current) => ({ ...current, from: event.currentTarget.value }))}
            required
            type="date"
            value={filters.from}
          />
        </label>
        <label className="grid gap-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-ink-muted">
          To
          <input
            className="min-h-10 border border-[#e4dfd6] bg-white px-3 text-xs font-normal tracking-normal text-obsidian"
            min={filters.from}
            onChange={(event) => setFilters((current) => ({ ...current, to: event.currentTarget.value }))}
            required
            type="date"
            value={filters.to}
          />
        </label>
        <button
          className="inline-flex min-h-10 items-center gap-2 bg-obsidian px-4 py-2 text-xs font-medium text-white"
          type="submit"
        >
          <CalendarDays aria-hidden="true" size={14} />
          Apply dates
        </button>
        {filterError && <p className="basis-full text-xs text-red-800" role="alert">{filterError}</p>}
      </form>
      <ResourceState error={error} isLoading={isLoading} refresh={refresh}>
        {data && (
          <>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
              <AdminStatCard
                icon={<CircleDollarSign aria-hidden="true" size={17} />}
                label="Total revenue"
                note="Selected dates; excludes cancelled, failed, and refunded orders"
                value={formatPrice(data.summary.revenue)}
              />
              <AdminStatCard
                icon={<ClipboardList aria-hidden="true" size={17} />}
                label="Total orders"
                note="Qualifying orders in the selected date range"
                value={data.summary.orders.toLocaleString()}
              />
              <AdminStatCard
                icon={<Users aria-hidden="true" size={17} />}
                label="Total customers"
                note="Registered customer records"
                value={data.summary.customers.toLocaleString()}
              />
              <AdminStatCard
                icon={<Package aria-hidden="true" size={17} />}
                label="Total products"
                note="Products in the current catalog"
                value={data.summary.products.toLocaleString()}
              />
              <AdminStatCard
                icon={<BarChart3 aria-hidden="true" size={17} />}
                label="Average order value"
                note="Revenue divided by qualifying orders"
                value={formatPrice(data.summary.averageOrderValue)}
              />
            </div>

            <section className="mt-6 border border-[#e9e5dd] bg-white p-5 sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-[0.58rem] font-semibold uppercase tracking-[0.17em] text-ink-muted">
                    Monthly sales
                  </p>
                  <h2 className="mt-1 font-display text-2xl">Revenue by month</h2>
                </div>
                <BarChart3 aria-hidden="true" className="text-ink-muted" size={19} />
              </div>
              {monthly.length > 0 && (
                <div className="mt-7 overflow-x-auto">
                  <div
                    className="grid h-60 items-end gap-3 border-b border-[#e9e5dd] pb-3 sm:gap-5"
                    style={{
                      gridTemplateColumns: `repeat(${monthly.length}, minmax(48px, 1fr))`,
                      minWidth: `${Math.max(560, monthly.length * 68)}px`,
                    }}
                  >
                    {monthly.map((month) => (
                      <div className="flex h-full flex-col items-center justify-end gap-2" key={month.key}>
                        <span className="text-center text-[0.58rem] text-ink-muted">
                          {month.revenue ? formatPrice(month.revenue) : '—'}
                        </span>
                        <div className="flex h-40 w-full items-end justify-center">
                          <span
                            className="w-full max-w-12 bg-[#b4a58c] transition-[height] duration-500"
                            style={{ height: `${Math.max(month.revenue ? 4 : 0, (month.revenue / maxRevenue) * 100)}%` }}
                            title={`${month.label}: ${month.orders} orders`}
                          />
                        </div>
                        <span className="text-[0.62rem] text-ink-muted">{month.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <p className="mt-4 text-[0.65rem] leading-5 text-ink-muted">
                Sales are grouped by order date in UTC. Cancelled, failed, and refunded orders are excluded.
              </p>
            </section>

            <section className="mt-6">
              <div className="mb-3 flex items-end justify-between gap-4">
                <div>
                  <p className="text-[0.58rem] font-semibold uppercase tracking-[0.17em] text-ink-muted">
                    Product performance
                  </p>
                  <h2 className="mt-1 font-display text-2xl">Best-selling products</h2>
                </div>
                <span className="text-xs text-ink-muted">Top 10 by units sold</span>
              </div>
              <AdminTable
                columns={bestSellingColumns}
                emptyTitle="No product sales in this date range"
                rowKey={(product) => `${product.productId ?? 'unlisted'}-${product.name}`}
                rows={data.bestSellingProducts.slice(0, 10)}
              />
            </section>

            <section className="mt-6">
              <div className="mb-3">
                <p className="text-[0.58rem] font-semibold uppercase tracking-[0.17em] text-ink-muted">
                  Sales by category
                </p>
                <h2 className="mt-1 font-display text-2xl">Category performance</h2>
              </div>
              <AdminTable
                columns={categoryColumns}
                emptyTitle="No category sales in this date range"
                rowKey={(category) => category.category}
                rows={data.categoryPerformance}
              />
            </section>

            <section className="mt-6">
              <div className="mb-3 flex items-end justify-between gap-4">
                <div>
                  <p className="text-[0.58rem] font-semibold uppercase tracking-[0.17em] text-ink-muted">
                    Inventory health
                  </p>
                  <h2 className="mt-1 font-display text-2xl">Low-stock products</h2>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
                  <Boxes aria-hidden="true" size={14} />
                  {data.lowStockProducts.length.toLocaleString()} products · {data.lowStockThreshold} or fewer per variant
                </span>
              </div>
              <AdminTable
                columns={lowStockColumns}
                emptyTitle="No low-stock products"
                emptyDescription={`All product variants currently have more than ${data.lowStockThreshold} units in stock.`}
                rowKey={(product) => product.productId}
                rows={data.lowStockProducts}
              />
            </section>
          </>
        )}
      </ResourceState>
    </>
  )
}

function SettingsWorkspace() {
  const loadSettings = useCallback(() => getShippingSettings(), [])
  const { data, error, isLoading, refresh } = useAdminResource(loadSettings)
  const [draftZones, setDraftZones] = useState<ShippingSettings['shippingZones'] | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [saved, setSaved] = useState(false)

  const zones = draftZones ?? data?.shippingZones ?? []

  function updateZone(
    index: number,
    patch: Partial<ShippingSettings['shippingZones'][number]>,
  ) {
    setDraftZones(
      zones.map((zone, zoneIndex) =>
        zoneIndex === index ? { ...zone, ...patch } : zone,
      ),
    )
    setSaveError('')
    setSaved(false)
  }

  function addZone() {
    if (zones.length >= 20) {
      setSaveError('You can configure up to 20 delivery zones.')
      return
    }
    let sequence = zones.length + 1
    let code = `zone_${sequence}`
    while (zones.some((zone) => zone.code === code)) {
      sequence += 1
      code = `zone_${sequence}`
    }
    setDraftZones([
      ...zones,
      {
        code,
        name: `New zone ${sequence}`,
        cities: [],
        deliveryFee: null,
        estimatedMinDays: 3,
        estimatedMaxDays: 7,
        isFallback: false,
        isActive: true,
      },
    ])
    setSaveError('')
    setSaved(false)
  }

  function removeZone(index: number) {
    const zone = zones[index]
    if (!zone || zone.code === 'inside_dhaka' || zone.code === 'outside_dhaka') {
      return
    }
    setDraftZones(zones.filter((_, zoneIndex) => zoneIndex !== index))
    setSaveError('')
    setSaved(false)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving) return
    if (zones.length < 2 || zones.length > 20) {
      setSaveError('Configure between 2 and 20 delivery zones.')
      return
    }
    const insideDhaka = zones.find((zone) => zone.code === 'inside_dhaka')
    const outsideDhaka = zones.find((zone) => zone.code === 'outside_dhaka')
    if (
      !insideDhaka?.isActive ||
      insideDhaka.isFallback ||
      !insideDhaka.cities.some(
        (city) => city.trim().toLowerCase().replace(/\s+/g, ' ') === 'dhaka',
      ) ||
      !outsideDhaka?.isActive ||
      !outsideDhaka.isFallback ||
      zones.filter((zone) => zone.isFallback).length !== 1
    ) {
      setSaveError('Keep Inside Dhaka active with Dhaka assigned, and keep Outside Dhaka active as the only fallback zone.')
      return
    }
    const assignedCities = new Set<string>()
    for (const zone of zones) {
      if (
        zone.deliveryFee == null ||
        !Number.isFinite(zone.deliveryFee) ||
        zone.deliveryFee < 0
      ) {
        setSaveError(`Set a valid delivery fee for ${zone.name}.`)
        return
      }
      if (
        !Number.isInteger(zone.estimatedMinDays) ||
        !Number.isInteger(zone.estimatedMaxDays) ||
        zone.estimatedMinDays < 0 ||
        zone.estimatedMaxDays < zone.estimatedMinDays ||
        zone.estimatedMaxDays > 60
      ) {
        setSaveError(`Set a valid delivery window for ${zone.name}.`)
        return
      }
      for (const city of zone.cities) {
        const cityKey = city.trim().toLowerCase().replace(/\s+/g, ' ')
        if (!cityKey || assignedCities.has(cityKey)) {
          setSaveError(`Remove empty or duplicate city assignments in ${zone.name}.`)
          return
        }
        assignedCities.add(cityKey)
      }
    }
    setIsSaving(true)
    setSaveError('')
    setSaved(false)
    try {
      const result = await saveShippingSettings(zones)
      setDraftZones(result.shippingZones)
      setSaved(true)
      refresh()
    } catch (caughtError) {
      setSaveError(
        caughtError instanceof Error ? caughtError.message : 'Settings could not be saved.',
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <AdminPageHeader
        description="Manage delivery charges and estimated delivery windows by destination."
        eyebrow="Experience / Store configuration"
        title="Settings"
      />
      <ResourceState error={error} isLoading={isLoading} refresh={refresh}>
        {data && (
          <form onSubmit={handleSubmit}>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl">Delivery zones</h2>
                <p className="mt-1 text-xs text-ink-muted">
                  Currency: {data.currency}. Set a fee for every zone; city matches take precedence over Outside Dhaka.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  className="inline-flex min-h-10 items-center justify-center gap-2 border border-border bg-white px-4 text-[0.65rem] font-semibold uppercase tracking-[0.12em] transition-colors hover:border-obsidian disabled:opacity-60"
                  disabled={isSaving || zones.length >= 20}
                  onClick={addZone}
                  type="button"
                >
                  <Plus aria-hidden="true" size={14} /> Add zone
                </button>
                <button
                  className="inline-flex min-h-10 items-center justify-center gap-2 bg-obsidian px-4 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#34332f] disabled:opacity-60"
                  disabled={isSaving}
                  type="submit"
                >
                  {isSaving ? (
                    <LoaderCircle aria-hidden="true" className="animate-spin" size={14} />
                  ) : saved ? (
                    <Check aria-hidden="true" size={14} />
                  ) : null}
                  {isSaving ? 'Saving…' : saved ? 'Saved' : 'Save settings'}
                </button>
              </div>
            </div>

            {saveError && (
              <p aria-live="polite" className="mb-4 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900" role="alert">
                {saveError}
              </p>
            )}
            {saved && (
              <p aria-live="polite" className="mb-4 border border-[#d6e5d7] bg-[#edf5ed] px-4 py-3 text-sm text-[#345b3c]" role="status">
                Delivery settings saved.
              </p>
            )}

            <div className="grid gap-4 xl:grid-cols-2">
              {zones.map((zone, index) => (
                <section className="border border-[#e9e5dd] bg-white p-5 sm:p-6" key={zone.code}>
                  <div className="mb-5 flex items-start justify-between gap-3 border-b border-[#eeeae3] pb-4">
                    <div>
                      <p className="text-[0.58rem] font-semibold uppercase tracking-[0.15em] text-ink-muted">
                        {zone.code}
                      </p>
                      <h3 className="mt-1 font-display text-xl">{zone.name}</h3>
                    </div>
                    <div className="flex items-center gap-3">
                      <AdminStatusBadge status={zone.isActive ? 'active' : 'inactive'} />
                      {zone.code !== 'inside_dhaka' &&
                        zone.code !== 'outside_dhaka' && (
                          <button
                            aria-label={`Remove ${zone.name}`}
                            className="grid size-9 place-items-center text-ink-muted transition-colors hover:bg-red-50 hover:text-red-800 disabled:opacity-50"
                            disabled={isSaving}
                            onClick={() => removeZone(index)}
                            type="button"
                          >
                            <Trash2 aria-hidden="true" size={15} />
                          </button>
                        )}
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Zone name"
                      maxLength={80}
                      onChange={(event) => updateZone(index, { name: event.currentTarget.value })}
                      required
                      value={zone.name}
                    />
                    <Input
                      label="Delivery fee (BDT)"
                      min="0"
                      onChange={(event) =>
                        updateZone(index, {
                          deliveryFee:
                            event.currentTarget.value === ''
                              ? null
                              : Number(event.currentTarget.value),
                        })
                      }
                      required
                      step="1"
                      type="number"
                      value={zone.deliveryFee ?? ''}
                    />
                    <Input
                      label="Minimum days"
                      max="60"
                      min="0"
                      onChange={(event) => updateZone(index, { estimatedMinDays: Number(event.currentTarget.value) })}
                      required
                      type="number"
                      value={zone.estimatedMinDays}
                    />
                    <Input
                      label="Maximum days"
                      max="60"
                      min="0"
                      onChange={(event) => updateZone(index, { estimatedMaxDays: Number(event.currentTarget.value) })}
                      required
                      type="number"
                      value={zone.estimatedMaxDays}
                    />
                  </div>
                  <label className="mt-4 grid gap-2 text-xs font-medium text-ink-muted">
                    Cities <span className="font-normal">Comma-separated city or district names</span>
                    <textarea
                      className="min-h-24 border border-border bg-[#fcfbf9] px-3 py-2.5 text-sm text-obsidian outline-none focus:border-obsidian"
                      onChange={(event) =>
                        updateZone(index, {
                          cities: event.currentTarget.value
                            .split(',')
                            .map((city) => city.trim())
                            .filter(Boolean),
                        })
                      }
                      value={zone.cities.join(', ')}
                    />
                  </label>
                  <div className="mt-4 flex flex-wrap gap-5 border-t border-[#eeeae3] pt-4">
                    <label className="inline-flex items-center gap-2 text-xs">
                      <input
                        checked={zone.isActive}
                        disabled={
                          isSaving ||
                          zone.code === 'inside_dhaka' ||
                          zone.code === 'outside_dhaka'
                        }
                        onChange={(event) => updateZone(index, { isActive: event.currentTarget.checked })}
                        type="checkbox"
                      />
                      Active
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs">
                      <input
                        checked={zone.isFallback}
                        disabled={isSaving || zone.code !== 'outside_dhaka'}
                        onChange={(event) => updateZone(index, { isFallback: event.currentTarget.checked })}
                        type="checkbox"
                      />
                      Outside Dhaka fallback
                    </label>
                  </div>
                </section>
              ))}
            </div>
          </form>
        )}
      </ResourceState>
    </>
  )
}

function CouponsWorkspace() {
  const [search, setSearch] = useState('')
  const [appliedSearch, setAppliedSearch] = useState('')
  const loadCoupons = useCallback(() => getAdminCoupons(appliedSearch), [appliedSearch])
  const { data, error, isLoading, refresh } = useAdminResource(loadCoupons)
  const columns: AdminColumn<AdminCoupon>[] = [
    { key: 'code', header: 'Code', render: (coupon) => <span className="font-semibold tracking-[0.08em]">{coupon.code}</span> },
    {
      key: 'discount',
      header: 'Discount',
      render: (coupon) => coupon.discountType === 'percentage' ? `${coupon.value}%` : formatPrice(coupon.value),
    },
    { key: 'minimum', header: 'Minimum order', render: (coupon) => formatPrice(coupon.minimumOrderAmount) },
    {
      key: 'usage',
      header: 'Usage',
      render: (coupon) => `${coupon.usageCount}${coupon.usageLimit ? ` / ${coupon.usageLimit}` : ''}`,
    },
    { key: 'expires', header: 'Expires', render: (coupon) => coupon.expiresAt ? dateLabel(coupon.expiresAt) : 'No expiry' },
    { key: 'status', header: 'Status', render: (coupon) => <AdminStatusBadge status={coupon.isActive ? 'active' : 'inactive'} /> },
  ]
  return (
    <>
      <AdminPageHeader
        description="Review discount rules, usage limits, and active periods."
        eyebrow="Commerce / Promotions"
        title="Coupons"
      />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <AdminSearch onChange={setSearch} onSubmit={() => setAppliedSearch(search)} placeholder="Search coupon code" value={search} />
        <span className="text-xs text-ink-muted">{data?.meta.total ?? 0} coupons</span>
      </div>
      <ResourceState error={error} isLoading={isLoading} refresh={refresh}>
        {data && <AdminTable columns={columns} emptyTitle="No coupons yet" emptyDescription="Coupon records created in the store database appear here." rowKey={(coupon) => coupon._id} rows={data.data} />}
      </ResourceState>
    </>
  )
}

function ReviewsWorkspace() {
  const [status, setStatus] = useState('')
  const [updatingId, setUpdatingId] = useState('')
  const [actionError, setActionError] = useState('')
  const loadReviews = useCallback(() => getAdminReviews(status), [status])
  const { data, error, isLoading, refresh } = useAdminResource(loadReviews)
  async function updateReview(review: AdminReview, nextStatus: AdminReview['status']) {
    setUpdatingId(review._id)
    setActionError('')
    try {
      await setAdminReviewStatus(review._id, nextStatus)
      refresh()
    } catch (caughtError) {
      setActionError(caughtError instanceof Error ? caughtError.message : 'Review status update failed.')
    } finally {
      setUpdatingId('')
    }
  }
  const columns: AdminColumn<AdminReview>[] = [
    { key: 'product', header: 'Product', render: (review) => review.product?.name ?? 'Product removed' },
    {
      key: 'review',
      header: 'Review',
      render: (review) => (
        <span className="block max-w-[360px]">
          <span className="block font-medium">{review.title || `${review.rating} star review`}</span>
          <span className="mt-1 block line-clamp-2 text-[0.65rem] text-ink-muted">{review.body}</span>
        </span>
      ),
    },
    { key: 'customer', header: 'Customer', render: (review) => review.user?.name ?? 'Customer' },
    { key: 'rating', header: 'Rating', render: (review) => `${review.rating} / 5` },
    {
      key: 'status',
      header: 'Moderation',
      render: (review) => (
        <label>
          <span className="sr-only">Moderation status for review by {review.user?.name ?? 'customer'}</span>
          <select
            className="border border-[#e4dfd6] bg-white px-2 py-2 text-[0.65rem] capitalize outline-none focus:border-obsidian disabled:opacity-50"
            disabled={updatingId === review._id}
            onChange={(event) => {
              const nextStatus = event.currentTarget.value as AdminReview['status']
              if (nextStatus !== review.status) void updateReview(review, nextStatus)
            }}
            value={review.status}
          >
            {(['pending', 'approved', 'rejected'] as const).map((value) => (
              <option key={value} value={value}>{value}</option>
            ))}
          </select>
        </label>
      ),
    },
  ]
  return (
    <>
      <AdminPageHeader
        description="Review customer feedback and moderate what appears in the storefront."
        eyebrow="Experience / Moderation"
        title="Reviews"
      />
      {actionError && <p aria-live="polite" className="mb-4 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900" role="alert">{actionError}</p>}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <label className="relative">
          <span className="sr-only">Filter reviews by moderation status</span>
          <select className="min-h-10 appearance-none border border-[#e4dfd6] bg-white py-2 pl-3 pr-9 text-xs capitalize outline-none focus:border-obsidian" onChange={(event) => setStatus(event.currentTarget.value)} value={status}>
            <option value="">All reviews</option>
            {(['pending', 'approved', 'rejected'] as const).map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
          <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted" size={13} />
        </label>
        <span className="text-xs text-ink-muted">{data?.meta.total ?? 0} reviews</span>
      </div>
      <ResourceState error={error} isLoading={isLoading} refresh={refresh}>
        {data && <AdminTable columns={columns} emptyTitle="No reviews found" emptyDescription="Reviews submitted by customers will appear here." rowKey={(review) => review._id} rows={data.data} />}
      </ResourceState>
    </>
  )
}

function BannersWorkspace() {
  const loadBanners = useCallback(() => getAdminBanners(), [])
  const { data, error, isLoading, refresh } = useAdminResource(loadBanners)
  const columns: AdminColumn<AdminBanner>[] = [
    {
      key: 'banner',
      header: 'Campaign',
      render: (banner) => (
        <span className="flex items-center gap-3">
          <img alt="" className="h-10 w-16 object-cover" loading="lazy" src={banner.image} />
          <span>
            <span className="block font-medium">{banner.title}</span>
            <span className="mt-1 block text-[0.65rem] text-ink-muted">{banner.subtitle || '—'}</span>
          </span>
        </span>
      ),
    },
    { key: 'placement', header: 'Placement', render: (banner) => banner.placement.replaceAll('_', ' ') },
    { key: 'period', header: 'Campaign period', render: (banner) => `${banner.startsAt ? dateLabel(banner.startsAt) : 'Always'} – ${banner.endsAt ? dateLabel(banner.endsAt) : 'No end date'}` },
    { key: 'status', header: 'Status', render: (banner) => <AdminStatusBadge status={banner.isActive ? 'active' : 'inactive'} /> },
  ]
  return (
    <>
      <AdminPageHeader
        description="Review campaign artwork, placement, schedule, and visibility."
        eyebrow="Experience / Merchandising"
        title="Banners"
      />
      <ResourceState error={error} isLoading={isLoading} refresh={refresh}>
        {data && <AdminTable columns={columns} emptyTitle="No banners yet" emptyDescription="Campaign banners saved in the store database appear here." rowKey={(banner) => banner._id} rows={data.data} />}
      </ResourceState>
    </>
  )
}

export function AdminWorkspacePage({ section }: { section: AdminSection }) {
  const { admin } = useOutletContext<AdminOutletContext>()
  const adminOnlySections: AdminSection[] = ['customers', 'coupons', 'reviews', 'settings']

  if (adminOnlySections.includes(section) && !isStoreManager(admin.role)) {
    return (
      <>
        <AdminPageHeader
          description="This area is restricted to store administrators."
          eyebrow="Workspace / Access control"
          title="Access restricted"
        />
        <AdminModuleUnavailable
          description="Your current admin role does not have permission to view this section."
          title="Administrator permission required"
        />
      </>
    )
  }

  switch (section) {
    case 'products':
      return <ProductsWorkspace />
    case 'categories':
      return <CategoriesWorkspace />
    case 'orders':
      return <OrdersWorkspace />
    case 'customers':
      return <CustomersWorkspace />
    case 'inventory':
      return <InventoryWorkspace />
    case 'analytics':
      return <AnalyticsWorkspace />
    case 'settings':
      return <SettingsWorkspace />
    case 'coupons':
      return <CouponsWorkspace />
    case 'reviews':
      return <ReviewsWorkspace />
    case 'banners':
      return <BannersWorkspace />
  }
}
