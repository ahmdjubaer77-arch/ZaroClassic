import {
  ArrowRight, BarChart3, Boxes, CalendarDays, ClipboardList, Package,
  ChevronDown, Plus, Settings2, Shirt, ShoppingCart, Tag, TrendingUp, Users,
} from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { AdminError, AdminLoading, AdminStatusBadge } from '../components/admin/AdminPrimitives'
import { useAdminResource } from '../hooks/useAdminResource'
import { getAdminOrders, getAdminProducts, type AdminOrder } from '../lib/adminApi'
import { formatPrice } from '../lib/formatPrice'
import type { AdminOutletContext } from '../components/layout/AdminLayout'

type Metric = 'revenue' | 'orders' | 'customers'
const dayLabel = (date: Date) => date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
const dateLabel = (date: string) => new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })

function SalesChart({ orders }: { orders: AdminOrder[] }) {
  const [metric, setMetric] = useState<Metric>('revenue')
  const [today] = useState(() => new Date())
  const points = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(today)
      date.setDate(today.getDate() - (6 - i))
      return date
    })
    return days.map((date) => {
      const matching = orders.filter((order) => {
        const created = new Date(order.createdAt)
        return created.toDateString() === date.toDateString() && order.status !== 'cancelled'
      })
      const value = metric === 'revenue'
        ? matching.reduce((sum, order) => sum + order.total, 0)
        : metric === 'orders'
          ? matching.length
          : new Set(matching.map((order) => order.customer.email || order.customer.phone || order.customer.name)).size
      return { date, value }
    })
  }, [metric, orders, today])
  const maximum = Math.max(1, ...points.map((point) => point.value))
  const path = points.map((point, index) => {
    const x = 30 + index * 110
    const y = 165 - (point.value / maximum) * 112
    return `${index ? 'L' : 'M'} ${x} ${y}`
  }).join(' ')
  const overall = metric === 'revenue'
    ? formatPrice(orders.filter((order) => order.status !== 'cancelled').reduce((sum, order) => sum + order.total, 0))
    : metric === 'orders'
      ? String(orders.filter((order) => order.status !== 'cancelled').length)
      : String(new Set(orders.map((order) => order.customer.email || order.customer.phone || order.customer.name)).size)
  return <section className="admin-panel admin-chart-panel">
    <div className="admin-panel-heading"><div><h2>{metric === 'revenue' ? 'Revenue overview' : metric === 'orders' ? 'Orders overview' : 'Customers overview'}</h2><p className="admin-chart-total">{overall} <span>↑ This period</span></p></div>
      <div className="admin-chart-tabs" aria-label="Sales metric">{(['orders', 'revenue', 'customers'] as Metric[]).map((item) => <button aria-pressed={metric === item} key={item} onClick={() => setMetric(item)} type="button">{item}</button>)}</div>
    </div>
    <div className="admin-chart-wrap"><div className="admin-chart-ylabels"><span>High</span><span>Mid</span><span>Low</span></div><svg aria-label={`${metric} over the last seven days`} className="admin-chart" role="img" viewBox="0 0 690 190" preserveAspectRatio="none"><defs><linearGradient id="sales-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#171717" stopOpacity=".14"/><stop offset="100%" stopColor="#171717" stopOpacity="0"/></linearGradient></defs>{[53,109,165].map((y) => <line key={y} x1="20" x2="680" y1={y} y2={y} stroke="#e9e3dc" strokeDasharray="3 4"/>)}<path d={`${path} L 690 175 L 30 175 Z`} fill="url(#sales-fill)"/><path d={path} fill="none" stroke="#111" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>{points.map((p, i) => <circle key={p.date.toISOString()} cx={30 + i * 110} cy={165 - (p.value / maximum) * 112} r="3.5" fill="#111" stroke="#fff" strokeWidth="2"/>)}</svg></div>
    <div className="admin-chart-xlabels">{points.map(({ date }) => <span key={date.toISOString()}>{dayLabel(date)}</span>)}</div>
    <p className="admin-data-note">Based on the latest 100 orders available.</p>
  </section>
}

export function AdminPage() {
  const { admin } = useOutletContext<AdminOutletContext>()
  const loadOverview = useCallback(() => Promise.all([getAdminProducts(), getAdminOrders()]), [])
  const { data, error, isLoading, refresh } = useAdminResource(loadOverview)
  if (isLoading) return <AdminLoading label="Preparing your overview…" />
  if (error || !data) return <><div className="admin-welcome"><div><p className="admin-eyebrow">Overview</p><h1>Good morning, {admin.name}.</h1><p>Here’s a quick overview of your store.</p></div><span className="admin-date"><CalendarDays size={17}/>Last 7 days<ChevronDown size={15}/></span></div><AdminError message={error || 'Dashboard data is unavailable.'} onRetry={refresh} /></>
  const [products, orders] = data
  const activeOrders = orders.data.filter((order) => order.status !== 'cancelled')
  const revenue = activeOrders.reduce((sum, order) => sum + order.total, 0)
  const customers = new Set(orders.data.map((order) => order.customer.email || order.customer.phone || order.customer.name)).size
  const metrics = [
    { label: 'Total products', value: products.meta.total.toLocaleString(), icon: Package, change: 'Catalog' },
    { label: 'Total orders', value: orders.meta.total.toLocaleString(), icon: ShoppingCart, change: `${activeOrders.length} active` },
    { label: 'Total revenue', value: formatPrice(revenue), icon: BarChart3, change: 'Recent orders' },
    { label: 'Total customers', value: customers.toLocaleString(), icon: Users, change: 'From recent orders' },
  ]
  return <>
    <div className="admin-welcome"><div><p className="admin-eyebrow">Overview</p><h1>Good morning, {admin.name}.</h1><p>Here’s a quick overview of your store.</p></div><span className="admin-date"><CalendarDays size={17}/>Last 7 days<ChevronDown size={15}/></span></div>
    <div className="admin-metrics">{metrics.map(({label,value,icon:Icon,change}) => <article className="admin-metric" key={label}><div><Icon size={20}/><span>{label.replace('Total ', '')}</span></div><strong>{value}</strong><small>{change}</small></article>)}</div>
    <div className="admin-dashboard-grid"><SalesChart orders={orders.data}/><Link className="admin-operations" to="/admin/inventory"><span className="admin-ops-mark">ZC</span><h2>Store operations</h2><p>Manage your store, inventory<br/> and customer experience.</p><span className="admin-ops-link">Manage store <ArrowRight size={16}/></span></Link></div>
    <div className="admin-lower-grid"><section className="admin-panel admin-recent"><div className="admin-panel-heading"><h2>Recent orders</h2><Link to="/admin/orders">View all orders <ArrowRight size={15}/></Link></div>{orders.data.length ? <div className="admin-recent-list"><div className="admin-order-head"><span>Order ID</span><span>Customer</span><span>Items</span><span>Amount</span><span>Status</span><span>Date</span></div>{orders.data.slice(0,5).map((order)=><Link className="admin-order-row" key={order._id} to="/admin/orders"><span className="admin-order-number">#{order.orderNumber}</span><span>{order.customer.name}</span><span>{order.items?.reduce((n,item)=>n+item.quantity,0) ?? 0} items</span><strong>{formatPrice(order.total)}</strong><AdminStatusBadge status={order.status}/><span>{dateLabel(order.createdAt)}</span></Link>)}</div>:<div className="admin-empty-orders"><ClipboardList size={20}/>New customer orders will appear here.</div>}</section>
      <section className="admin-panel admin-quick"><div className="admin-panel-heading"><h2>Quick actions</h2></div><div className="admin-quick-grid"><Link to="/admin/products"><Plus/><span>Add product</span></Link><Link to="/admin/categories"><Tag/><span>New category</span></Link><Link to="/admin/banners"><TrendingUp/><span>Create banner</span></Link><Link to="/admin/settings"><Settings2/><span>Store settings</span></Link></div><div className="admin-quick-links"><Link to="/admin/inventory"><Boxes size={15}/> Inventory</Link><Link to="/admin/orders"><ClipboardList size={15}/> Orders</Link><Link to="/admin/products"><Shirt size={15}/> Products</Link></div></section></div>
  </>
}
