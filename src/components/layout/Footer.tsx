import { Link } from 'react-router-dom'
import { PageContainer } from './PageContainer'

const currentYear = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="mt-auto bg-obsidian py-10 text-ivory sm:py-14">
      <PageContainer>
        <div className="grid gap-8 sm:grid-cols-2 sm:items-start lg:grid-cols-[2fr_1fr_1fr]">
          <div>
            <Link
              className="text-base font-semibold tracking-[0.16em]"
              to="/"
            >
              ZAROCLASSIC
            </Link>
            <p className="mt-2 text-[0.62rem] uppercase tracking-[0.2em] text-ivory/70">
              Timeless style. Modern identity.
            </p>
            <p className="mt-5 text-xs text-ivory/70">
              Considered essentials for the modern man.
            </p>
          </div>
          <nav aria-label="Shop links" className="grid content-start gap-3 text-xs">
            <span className="mb-1 text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-ivory/50">
              Explore
            </span>
            <Link className="transition-colors hover:text-sand" to="/shop">
              Shop all
            </Link>
            <Link className="transition-colors hover:text-sand" to="/collections">
              Collections
            </Link>
            <Link className="transition-colors hover:text-sand" to="/about">
              Our story
            </Link>
          </nav>
          <nav aria-label="Customer care links" className="grid content-start gap-3 text-xs">
            <span className="mb-1 text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-ivory/50">
              Customer care
            </span>
            <Link className="transition-colors hover:text-sand" to="/contact">
              Contact us
            </Link>
            <Link className="transition-colors hover:text-sand" to="/track-order">
              Track an order
            </Link>
            <Link className="transition-colors hover:text-sand" to="/cart">
              Shopping bag
            </Link>
          </nav>
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-ivory/15 pt-5 text-[0.65rem] text-ivory/60 sm:flex-row sm:items-center sm:justify-between">
          <span>© {currentYear} ZaroClassic. All rights reserved.</span>
          <span>Made for everyday life in Bangladesh.</span>
        </div>
      </PageContainer>
    </footer>
  )
}
