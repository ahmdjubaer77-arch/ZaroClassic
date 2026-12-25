import { ArrowUpRight, RefreshCw, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageContainer } from './PageContainer'

export function AnnouncementBar() {
  return (
    <div className="w-full bg-obsidian text-ivory">
      <PageContainer className="flex min-h-9 items-center justify-between gap-4 px-3 sm:px-5" size="full">
        <div className="flex items-center justify-center gap-2 text-[0.58rem] font-medium tracking-wide sm:gap-3 sm:text-[0.65rem]">
          <Truck aria-hidden="true" className="hidden sm:block" size={14} />
          <span>Free delivery over ৳3,000</span>
          <span aria-hidden="true" className="text-ivory/50">
            |
          </span>
          <span className="inline-flex items-center gap-1.5">
            <RefreshCw aria-hidden="true" className="hidden sm:block" size={12} />
            7-day easy returns
          </span>
        </div>
        <div className="hidden items-center gap-5 text-[0.62rem] sm:flex">
          <Link
            className="inline-flex items-center gap-1 transition-colors hover:text-sand"
            to="/contact"
          >
            Help &amp; support
            <ArrowUpRight aria-hidden="true" size={12} />
          </Link>
          <Link className="hidden transition-colors hover:text-sand xl:inline" to="/account/orders">
            Track order
          </Link>
        </div>
      </PageContainer>
    </div>
  )
}
