import { Heart, Menu, Search, ShoppingBag, UserRound, X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useCartCount } from '../../context/useCartCount'
import {
  CustomerApiError,
  getCustomerProfile,
  type CustomerProfile,
} from '../../lib/customerApi'
import { AnnouncementBar } from './AnnouncementBar'
import { PageContainer } from './PageContainer'

const navigation = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'Collections', to: '/collections' },
  { label: 'About', to: '/about' },
  { label: 'My Account', to: '/account/profile' },
]

type HeaderProps = {
  isHomePage?: boolean
  isShopPage?: boolean
}

export function Header({
  isHomePage = false,
  isShopPage = false,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchDraft, setSearchDraft] = useState<string | null>(null)
  const [customerProfile, setCustomerProfile] = useState<CustomerProfile | null>(null)
  const [isScrolled, setIsScrolled] = useState(() => window.scrollY >= 36)
  const { itemCount, openCart } = useCartCount()
  const { search } = useLocation()
  const navigate = useNavigate()
  const searchQuery =
    searchDraft ?? new URLSearchParams(search).get('q') ?? ''

  useEffect(() => {
    function updateScrollState() {
      setIsScrolled(window.scrollY >= 36)
    }

    updateScrollState()
    window.addEventListener('scroll', updateScrollState, { passive: true })
    return () => window.removeEventListener('scroll', updateScrollState)
  }, [])

  useEffect(() => {
    let active = true
    function loadCustomerProfile() {
      const hasCustomerSessionCookie = document.cookie
        .split('; ')
        .some((cookie) => cookie.startsWith('zc_customer_csrf='))
      if (!hasCustomerSessionCookie) return

      getCustomerProfile()
        .then((profile) => {
          if (active) setCustomerProfile(profile)
        })
        .catch((error: unknown) => {
          if (!active) return
          setCustomerProfile(null)
          if (!(error instanceof CustomerApiError && error.status === 401)) {
            console.error('Could not load customer profile for the header.', error)
          }
        })
    }

    loadCustomerProfile()
    window.addEventListener('customer-profile-updated', loadCustomerProfile)
    return () => {
      active = false
      window.removeEventListener('customer-profile-updated', loadCustomerProfile)
    }
  }, [])

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = searchQuery.trim()
    setSearchDraft(null)
    navigate(query ? `/shop?q=${encodeURIComponent(query)}` : '/shop')
    setSearchOpen(false)
  }

  const headerClassName = isHomePage
    ? isScrolled
      ? 'fixed inset-x-0 top-0 z-50'
      : 'absolute inset-x-0 top-0 z-50'
    : isShopPage
      ? 'shop-header sticky -top-9 z-50'
      : 'glass-header sticky -top-9 z-50 border-b'

  return (
    <header className={headerClassName}>
      <div
        aria-hidden={!isHomePage && isScrolled}
        hidden={isHomePage && isScrolled}
        inert={!isHomePage && isScrolled}
      >
        <AnnouncementBar />
      </div>
      <PageContainer
        className="relative !mx-0 w-full !max-w-none !px-0 pt-0"
        size="full"
      >
        <div
          className={`grid min-h-[4.25rem] w-full grid-cols-[1fr_auto] items-center gap-1.5 rounded-b-xl border-b border-obsidian/10 bg-ivory/95 px-3 py-2 backdrop-blur-xl transition-[background-color,box-shadow] duration-300 sm:gap-4 sm:px-6 lg:grid-cols-[auto_1fr_auto] lg:px-8 ${
            isScrolled ? 'shadow-lg' : 'shadow-sm'
          }`}
        >
          <Link
            aria-label="ZaroClassic home"
            className="brand-link group inline-flex shrink-0 items-center gap-2 sm:gap-2.5"
            to="/"
          >
            <span className="brand-mark inline-flex size-9 items-center justify-center rounded-xl sm:size-11">
              <img
                alt=""
                className="h-5 w-8 object-contain sm:h-6 sm:w-10"
                src="/zaro-classic-logo.png"
              />
            </span>
            <span className="flex flex-col">
              <span className="block text-sm font-bold leading-none tracking-[0.08em] text-obsidian min-[390px]:text-base sm:text-xl sm:tracking-[0.1em]">
                ZAROCLASSIC
              </span>
              <span className="mt-1 flex items-center gap-1.5 text-[0.43rem] font-semibold uppercase tracking-[0.15em] text-ink-muted sm:text-[0.48rem] sm:tracking-[0.19em]">
                <span aria-hidden="true" className="h-px w-3 bg-sand" />
                Men&apos;s essentials
              </span>
            </span>
          </Link>

          <nav
            aria-label="Main navigation"
            className="hidden items-center justify-center gap-2 lg:flex xl:gap-3"
          >
            {navigation.map((item) => (
              <NavLink
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-full border border-transparent px-4 py-2.5 text-[0.78rem] font-semibold transition-colors hover:text-ink-muted ${
                    isActive
                      ? 'bg-obsidian/5 text-obsidian'
                      : 'text-obsidian'
                  }`
                }
                end={item.to === '/'}
                key={item.to}
                to={item.to}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center justify-self-end gap-0.5 sm:gap-2">
            <form
              aria-label="Product search"
              className="relative hidden w-60 items-center min-[1200px]:flex"
              onSubmit={handleSearchSubmit}
              role="search"
            >
              <Search
                aria-hidden="true"
                className="absolute left-3 z-10 text-obsidian"
                color="#171717"
                size={22}
                strokeWidth={2.2}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-12 top-1/2 z-10 h-6 w-px -translate-y-1/2 bg-obsidian/20"
              />
              <input
                aria-label="Search products"
                className="glass-input glass-search-input h-12 w-full rounded-full border pl-14 pr-3 text-sm text-obsidian placeholder:text-ink-muted"
                name="q"
                onChange={(event) => setSearchDraft(event.currentTarget.value)}
                placeholder="Search for products..."
                type="search"
                value={searchQuery}
              />
            </form>

            <button
              aria-controls="mobile-search"
              aria-expanded={searchOpen}
              aria-label={searchOpen ? 'Close product search' : 'Open product search'}
              className="glass-icon-button inline-flex size-10 items-center justify-center text-obsidian min-[1200px]:hidden"
              onClick={() => setSearchOpen((open) => !open)}
              type="button"
            >
              {searchOpen ? (
                <X aria-hidden="true" size={19} strokeWidth={1.7} />
              ) : (
                <Search aria-hidden="true" size={19} strokeWidth={1.7} />
              )}
            </button>

            <Link
              aria-label="Wishlist"
              className="glass-icon-button hidden size-9 items-center justify-center text-obsidian sm:size-10 sm:inline-flex"
              to="/account/profile?section=wishlist"
            >
              <Heart aria-hidden="true" size={19} strokeWidth={1.6} />
            </Link>
            <Link
              aria-label={customerProfile ? `Your profile, ${customerProfile.name}` : 'Your profile'}
              className="glass-icon-button hidden size-9 items-center justify-center overflow-hidden rounded-full p-0 text-obsidian sm:size-10 sm:inline-flex"
              title={customerProfile?.name}
              to="/account/profile"
            >
              {customerProfile?.profileImage ? (
                <img
                  alt=""
                  className="h-full w-full rounded-full object-cover"
                  src={customerProfile.profileImage.url}
                />
              ) : (
                <UserRound aria-hidden="true" size={19} strokeWidth={1.6} />
              )}
            </Link>
            <button
              aria-label={`Shopping bag, ${itemCount} ${
                itemCount === 1 ? 'item' : 'items'
              }`}
              className="glass-icon-button relative inline-flex size-10 items-center justify-center text-obsidian"
              onClick={openCart}
              type="button"
            >
              <ShoppingBag aria-hidden="true" size={19} strokeWidth={1.6} />
              <span
                aria-hidden="true"
                className="header-cart-count absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-obsidian px-1 text-[0.52rem] font-medium leading-none text-ivory"
              >
                {itemCount > 99 ? '99+' : itemCount}
              </span>
            </button>
            <button
              aria-controls="mobile-navigation"
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="glass-icon-button inline-flex size-10 items-center justify-center text-obsidian lg:hidden"
              onClick={() => setMenuOpen((open) => !open)}
              type="button"
            >
              {menuOpen ? (
                <X aria-hidden="true" size={20} strokeWidth={1.7} />
              ) : (
                <Menu aria-hidden="true" size={20} strokeWidth={1.7} />
              )}
            </button>
          </div>
        </div>

        <form
          aria-label="Product search"
          className={`${searchOpen ? 'flex' : 'hidden'} relative mt-2 w-full min-[1200px]:hidden`}
          id="mobile-search"
          onSubmit={handleSearchSubmit}
          role="search"
        >
          <Search
            aria-hidden="true"
            className="absolute left-3 top-1/2 z-10 -translate-y-1/2 text-obsidian"
            color="#171717"
            size={22}
            strokeWidth={2.2}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-12 top-1/2 z-10 h-6 w-px -translate-y-1/2 bg-obsidian/20"
          />
          <input
            aria-label="Search products"
            className="glass-input glass-search-input h-12 w-full rounded-full border pl-14 pr-3 text-sm text-obsidian placeholder:text-ink-muted"
            name="q"
            onChange={(event) => setSearchDraft(event.currentTarget.value)}
            placeholder="Search for products..."
            type="search"
            value={searchQuery}
          />
        </form>

        <nav
          aria-label="Mobile navigation"
          className={`${menuOpen ? 'grid' : 'hidden'} mt-0 gap-1 border-b border-obsidian/10 bg-ivory px-4 py-3 lg:hidden`}
          id="mobile-navigation"
        >
          {navigation.map((item) => (
            <NavLink
              className={({ isActive }) => `rounded-full px-4 py-3 text-base font-medium transition-colors hover:bg-obsidian/5 ${isActive ? 'bg-obsidian/5 text-obsidian' : 'text-obsidian'}`}
              end={item.to === '/'}
              key={item.to}
              onClick={() => setMenuOpen(false)}
              to={item.to}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </PageContainer>
    </header>
  )
}
