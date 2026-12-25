import {
  Activity,
  BarChart3,
  Boxes,
  ChevronDown,
  ChevronLeft,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Search,
  Settings2,
  Shirt,
  Store,
  Tag,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import {
  NavLink,
  Navigate,
  Outlet,
  useLocation,
  useNavigate,
} from 'react-router-dom'
import {
  AdminApiError,
  getAdminIdentity,
  logoutAdmin,
  type AdminIdentity,
} from '../../lib/adminApi'

export type AdminOutletContext = {
  admin: AdminIdentity
}

type AdminNavItem = {
  label: string
  to: string
  icon: LucideIcon
  roles?: AdminIdentity['role'][]
}

const navigation: { title: string; items: AdminNavItem[] }[] = [
  {
    title: 'Workspace',
    items: [
      { label: 'Overview', to: '/admin', icon: LayoutDashboard },
      { label: 'Analytics', to: '/admin/analytics', icon: BarChart3 },
    ],
  },
  {
    title: 'Commerce',
    items: [
      { label: 'Products', to: '/admin/products', icon: Shirt },
      { label: 'Categories', to: '/admin/categories', icon: Tag },
      { label: 'Orders', to: '/admin/orders', icon: ClipboardList },
      {
        label: 'Customers',
        to: '/admin/customers',
        icon: Users,
        roles: ['owner', 'admin'],
      },
      { label: 'Inventory', to: '/admin/inventory', icon: Boxes },
      {
        label: 'Coupons',
        to: '/admin/coupons',
        icon: CreditCard,
        roles: ['owner', 'admin'],
      },
    ],
  },
  {
    title: 'Experience',
    items: [
      {
        label: 'Reviews',
        to: '/admin/reviews',
        icon: MessageSquareText,
        roles: ['owner', 'admin'],
      },
      { label: 'Banners', to: '/admin/banners', icon: Activity },
      {
        label: 'Settings',
        to: '/admin/settings',
        icon: Settings2,
        roles: ['owner', 'admin'],
      },
    ],
  },
]

function visibleItems(items: AdminNavItem[], role: AdminIdentity['role']) {
  return items.filter((item) => !item.roles || item.roles.includes(role))
}

function Sidebar({
  admin,
  onNavigate,
  onLogout,
  isLoggingOut,
  logoutError,
}: {
  admin: AdminIdentity
  onNavigate?: () => void
  onLogout: () => void
  isLoggingOut: boolean
  logoutError: string
}) {
  return (
    <div className="admin-sidebar flex h-full flex-col">
      <div className="admin-brand border-b px-6 py-6">
        <NavLink
          aria-label="ZaroClassic admin overview"
          className="inline-flex items-center gap-3"
          onClick={onNavigate}
          to="/admin"
        >
          <span className="block w-full max-w-[218px] overflow-hidden rounded-xl bg-[#080807] shadow-sm transition-opacity hover:opacity-90">
            <img
              alt="ZaroClassic - Men's essentials"
              className="block aspect-[2/1] w-full object-contain"
              src="/zaro-classic-wordmark.png"
            />
          </span>
        </NavLink>
      </div>

      <nav aria-label="Admin navigation" className="admin-nav flex-1 space-y-7 overflow-y-auto px-4 py-6">
        {navigation.map((group) => {
          const items = visibleItems(group.items, admin.role)
          if (items.length === 0) return null
          return (
            <section key={group.title}>
              <h2 className="admin-nav-heading mb-2 px-3 text-[0.58rem] font-semibold uppercase tracking-[0.19em]">
                {group.title}
              </h2>
              <ul className="space-y-1">
                {items.map(({ label, to, icon: Icon }) => (
                  <li key={to}>
                    <NavLink
                      className={({ isActive }) =>
                        `group flex min-h-10 items-center gap-3 rounded-sm px-3 text-[0.78rem] transition-colors ${
                          isActive
                            ? 'admin-nav-active font-medium text-white'
                            : 'text-white/75 hover:bg-white/10 hover:text-white'
                        }`
                      }
                      end={to === '/admin'}
                      onClick={onNavigate}
                      to={to}
                    >
                      <Icon aria-hidden="true" size={16} strokeWidth={1.6} />
                      {label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </nav>

      <div className="admin-profile border-t p-4">
        <div className="flex items-center gap-3 px-2 py-2">
          <span className="admin-avatar grid size-9 shrink-0 place-items-center rounded-full text-xs font-medium uppercase">
            {admin.name.slice(0, 1)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-xs font-medium">{admin.name}</span>
            <span className="mt-1 block text-[0.62rem] capitalize text-white/60">
              {admin.role}
            </span>
          </span>
          <ChevronDown aria-hidden="true" className="text-white/60" size={14} />
        </div>
        {logoutError && (
          <p aria-live="polite" className="px-2 pb-2 text-xs text-red-800" role="alert">
            {logoutError}
          </p>
        )}
        <button
          className="mt-2 flex min-h-10 w-full items-center gap-3 rounded-sm px-3 text-xs text-white/65 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-50"
          disabled={isLoggingOut}
          onClick={onLogout}
          type="button"
        >
          <LogOut aria-hidden="true" size={15} />
          {isLoggingOut ? 'Signing out…' : 'Sign out'}
        </button>
      </div>
    </div>
  )
}

export function AdminLayout() {
  const [admin, setAdmin] = useState<AdminIdentity | null>(null)
  const [authState, setAuthState] = useState<'loading' | 'ready' | 'signed-out' | 'error'>('loading')
  const [authError, setAuthError] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)
  const [commandQuery, setCommandQuery] = useState('')
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const location = useLocation()
  const navigate = useNavigate()
  const commandInput = useRef<HTMLInputElement>(null)

  const commandItems = navigation.flatMap((group) =>
    visibleItems(group.items, admin?.role ?? 'editor').map((item) => ({
      ...item,
      group: group.title,
    })),
  )
  const matchingCommandItems = commandItems.filter((item) =>
    `${item.label} ${item.group}`.toLowerCase().includes(commandQuery.trim().toLowerCase()),
  )

  useEffect(() => {
    let active = true
    getAdminIdentity()
      .then((identity) => {
        if (!active) return
        setAdmin(identity)
        setAuthState('ready')
      })
      .catch((error: unknown) => {
        if (!active) return
        if (error instanceof AdminApiError && error.status === 401) {
          setAuthState('signed-out')
          return
        }
        setAuthError(
          error instanceof Error
            ? error.message
            : 'Could not verify your admin session.',
        )
        setAuthState('error')
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setCommandQuery('')
        setCommandOpen(true)
      }
      if (event.key === 'Escape') setCommandOpen(false)
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [])

  useEffect(() => {
    if (commandOpen) commandInput.current?.focus()
  }, [commandOpen])

  function openCommand() {
    setCommandQuery('')
    setCommandOpen(true)
  }

  async function handleLogout() {
    if (isLoggingOut) return
    setIsLoggingOut(true)
    setLogoutError('')
    try {
      await logoutAdmin()
      setAdmin(null)
      navigate('/admin/login', { replace: true })
    } catch (error) {
      setLogoutError(
        error instanceof Error ? error.message : 'Sign out failed. Try again.',
      )
    } finally {
      setIsLoggingOut(false)
    }
  }

  if (authState === 'loading') {
    return (
      <div className="grid min-h-screen place-items-center bg-ivory">
        <p className="text-xs uppercase tracking-[0.18em] text-ink-muted">
          Verifying admin access…
        </p>
      </div>
    )
  }
  if (authState === 'signed-out') {
    return <Navigate replace state={{ from: location.pathname }} to="/admin/login" />
  }
  if (authState === 'error') {
    return (
      <div className="grid min-h-screen place-items-center bg-ivory px-5">
        <div className="max-w-md border border-border bg-white p-7 text-center">
          <Store aria-hidden="true" className="mx-auto mb-4" size={22} />
          <h1 className="font-display text-2xl">Admin service unavailable</h1>
          <p className="mt-3 text-sm leading-6 text-ink-muted">{authError}</p>
          <button
            className="mt-6 border border-obsidian px-5 py-3 text-xs font-semibold uppercase tracking-[0.12em]"
            onClick={() => window.location.reload()}
            type="button"
          >
            Try again
          </button>
        </div>
      </div>
    )
  }
  if (!admin) return <Navigate replace to="/admin/login" />

  return (
    <div className="admin-shell min-h-screen text-obsidian lg:flex">
      <aside className="admin-sidebar-rail hidden w-[270px] shrink-0 lg:block">
        <div className="sticky top-0 h-screen">
          <Sidebar
            admin={admin}
            isLoggingOut={isLoggingOut}
            logoutError={logoutError}
            onLogout={handleLogout}
          />
        </div>
      </aside>

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="Close admin menu"
            className="absolute inset-0 bg-black/35"
            onClick={() => setMenuOpen(false)}
            type="button"
          />
          <aside className="admin-sidebar-rail relative h-full w-[min(84vw,300px)] shadow-xl">
            <button
              aria-label="Close menu"
              className="absolute right-3 top-4 z-10 grid size-9 place-items-center"
              onClick={() => setMenuOpen(false)}
              type="button"
            >
              <X aria-hidden="true" size={18} />
            </button>
            <Sidebar
              admin={admin}
              isLoggingOut={isLoggingOut}
              logoutError={logoutError}
              onLogout={handleLogout}
              onNavigate={() => setMenuOpen(false)}
            />
          </aside>
        </div>
      )}

      {commandOpen && (
        <div className="admin-command-layer">
          <button
            aria-label="Close workspace search"
            className="admin-command-backdrop"
            onClick={() => setCommandOpen(false)}
            type="button"
          />
          <section aria-labelledby="admin-command-title" aria-modal="true" className="admin-command-dialog" role="dialog">
            <div className="admin-command-search">
              <Search aria-hidden="true" size={19} />
              <input
                aria-label="Search admin workspace"
                onChange={(event) => setCommandQuery(event.currentTarget.value)}
                placeholder="Search workspace sections…"
                ref={commandInput}
                value={commandQuery}
              />
              <kbd>ESC</kbd>
            </div>
            <p className="admin-command-heading" id="admin-command-title">Workspace</p>
            <div className="admin-command-results">
              {matchingCommandItems.length ? matchingCommandItems.map(({ label, to, icon: Icon, group }) => (
                <button
                  className="admin-command-option"
                  key={to}
                  onClick={() => {
                    setCommandOpen(false)
                    navigate(to)
                  }}
                  type="button"
                >
                  <Icon aria-hidden="true" size={17} />
                  <span>{label}</span>
                  <small>{group}</small>
                </button>
              )) : <p className="admin-command-empty">No workspace sections match that search.</p>}
            </div>
          </section>
        </div>
      )}

      <div className="min-w-0 flex-1">
        <header className="admin-topbar sticky top-0 z-30 flex min-h-[68px] items-center justify-between gap-4 px-4 sm:px-7 lg:px-10">
          <div className="flex items-center gap-3">
            <button
              aria-label="Open admin menu"
              className="grid size-9 place-items-center border border-border lg:hidden"
              onClick={() => setMenuOpen(true)}
              type="button"
            >
              <Menu aria-hidden="true" size={17} />
            </button>
            <span className="text-sm font-semibold tracking-[-0.02em]">Admin Workspace</span>
          </div>
          <div className="flex items-center gap-3 sm:gap-5">
            <button
              aria-label="Search workspace sections"
              className="admin-command-mobile inline-flex size-10 items-center justify-center sm:hidden"
              onClick={openCommand}
              type="button"
            >
              <Search aria-hidden="true" size={18} />
            </button>
            <button
              aria-label="Search workspace sections (Control K)"
              className="admin-command-trigger hidden items-center gap-3 sm:flex"
              onClick={openCommand}
              type="button"
            >
              <Search aria-hidden="true" size={17} />
              <span>Search anything…</span>
              <kbd>Ctrl K</kbd>
            </button>
            <span className="hidden text-right sm:block">
              <span className="block text-xs font-medium">{admin.name}</span>
              <span className="mt-0.5 block text-[0.62rem] capitalize text-ink-muted">
                {admin.role}
              </span>
            </span>
            <span className="grid size-9 place-items-center rounded-full border border-border bg-white text-xs font-medium uppercase">
              {admin.name.slice(0, 1)}
            </span>
            <NavLink
              className="hidden items-center gap-1 text-[0.68rem] text-ink-muted transition-colors hover:text-obsidian md:inline-flex"
              to="/"
            >
              Storefront <ChevronLeft aria-hidden="true" className="rotate-180" size={13} />
            </NavLink>
          </div>
        </header>
        <main className="admin-main mx-auto w-full max-w-[1600px] px-4 py-7 sm:px-7 sm:py-9 lg:px-10 lg:py-8">
          <Outlet context={{ admin } satisfies AdminOutletContext} />
        </main>
      </div>
    </div>
  )
}
