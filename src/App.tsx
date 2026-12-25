import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { HomePage } from './components/home/HomePage'
import { AdminLayout } from './components/layout/AdminLayout'
import { CustomerLayout } from './components/layout/CustomerLayout'
import { CartCountProvider } from './context/CartCountProvider'
import { AdminPage } from './pages/AdminPage'
import { AdminLoginPage } from './pages/AdminLoginPage'
import { AdminWorkspacePage } from './pages/AdminWorkspacePage'
import { CategoryPage } from './pages/CategoryPage'
import { CartPage } from './pages/CartPage'
import { CheckoutPage } from './pages/CheckoutPage'
import { CustomerAccountPage } from './pages/CustomerAccountPage'
import { DesignSystemPage } from './pages/DesignSystemPage'
import { LoginPage, RegisterPage } from './pages/AccountAccessPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { OrderConfirmationPage } from './pages/OrderConfirmationPage'
import { OrderTrackingPage } from './pages/OrderTrackingPage'
import { ProductPage } from './pages/ProductPage'
import { RoutePlaceholderPage } from './pages/RoutePlaceholderPage'
import { ShopPage } from './pages/ShopPage'

function App() {
  return (
    <CartCountProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<CustomerLayout />}>
            <Route index element={<HomePage />} />
            <Route
              path="shop"
              element={<ShopPage />}
            />
            <Route path="category/:slug" element={<CategoryPage />} />
            <Route path="product/:slug" element={<ProductPage />} />
            <Route
              path="collections"
              element={
                <RoutePlaceholderPage
                  description="Discover the pieces and edits that define the ZaroClassic wardrobe."
                  eyebrow="ZaroClassic / Collections"
                  title="Collections"
                />
              }
            />
            <Route
              path="about"
              element={
                <RoutePlaceholderPage
                  description="Learn about the values and craftsmanship behind ZaroClassic."
                  eyebrow="Our story"
                  title="About ZaroClassic"
                />
              }
            />
            <Route
              path="contact"
              element={
                <RoutePlaceholderPage
                  description="Our customer care team is here to help with your questions."
                  eyebrow="Customer care"
                  title="Contact us"
                />
              }
            />
            <Route
              path="cart"
              element={<CartPage />}
            />
            <Route
              path="checkout"
              element={<CheckoutPage />}
            />
            <Route
              path="order-confirmation"
              element={<OrderConfirmationPage />}
            />
            <Route
              path="track-order"
              element={<OrderTrackingPage />}
            />
            <Route
              path="account/profile"
              element={<CustomerAccountPage />}
            />
            <Route
              path="account/orders"
              element={
                <RoutePlaceholderPage
                  description="Your past and current orders will appear here."
                  eyebrow="Your account"
                  title="Order history"
                />
              }
            />
            <Route path="design-system" element={<DesignSystemPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="account" element={<LoginPage />} />
          <Route path="admin/login" element={<AdminLoginPage />} />
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<AdminPage />} />
            <Route
              path="products"
              element={<AdminWorkspacePage section="products" />}
            />
            <Route
              path="categories"
              element={<AdminWorkspacePage section="categories" />}
            />
            <Route
              path="orders"
              element={<AdminWorkspacePage section="orders" />}
            />
            <Route
              path="customers"
              element={<AdminWorkspacePage section="customers" />}
            />
            <Route
              path="inventory"
              element={<AdminWorkspacePage section="inventory" />}
            />
            <Route
              path="coupons"
              element={<AdminWorkspacePage section="coupons" />}
            />
            <Route
              path="reviews"
              element={<AdminWorkspacePage section="reviews" />}
            />
            <Route
              path="banners"
              element={<AdminWorkspacePage section="banners" />}
            />
            <Route
              path="analytics"
              element={<AdminWorkspacePage section="analytics" />}
            />
            <Route
              path="settings"
              element={<AdminWorkspacePage section="settings" />}
            />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </CartCountProvider>
  )
}

export default App
