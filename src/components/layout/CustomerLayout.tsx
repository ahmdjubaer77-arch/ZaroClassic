import { Outlet, useLocation } from 'react-router-dom'
import { CartDrawer } from '../cart/CartDrawer'
import { Footer } from './Footer'
import { Header } from './Header'
import { CustomerWishlistProvider } from '../../context/CustomerWishlistProvider'

export function CustomerLayout() {
  const { pathname } = useLocation()

  return (
    <div className="flex min-h-screen flex-col">
      <CustomerWishlistProvider>
        <Header isHomePage={pathname === '/'} isShopPage={pathname === '/shop'} />
        <CartDrawer />
        <main className="flex-1">
          <Outlet />
        </main>
        <Footer />
      </CustomerWishlistProvider>
    </div>
  )
}
