import { Headphones, RefreshCw, ShieldCheck, Truck } from 'lucide-react'

const benefits = [
  {
    title: 'Free Delivery',
    detail: 'Over ৳3,000',
    Icon: Truck,
  },
  {
    title: '7-Day Returns',
    detail: 'Hassle-free',
    Icon: RefreshCw,
  },
  {
    title: 'Authentic Quality',
    detail: 'Premium & durable',
    Icon: ShieldCheck,
  },
  {
    title: 'Help & Support',
    detail: 'Always here',
    Icon: Headphones,
  },
]

export function BenefitsSection() {
  return (
    <section
      aria-label="Shopping benefits"
      className="w-full px-4 sm:px-8 lg:px-[7%]"
    >
        <ul className="glass-panel grid grid-cols-2 divide-x divide-y divide-border/70 rounded-[1.75rem] border border-white/65 px-2 py-2 sm:grid-cols-4 sm:divide-y-0 sm:rounded-full sm:px-4">
          {benefits.map(({ title, detail, Icon }) => (
            <li
              className="flex items-center justify-center gap-2 px-2 py-3 sm:gap-3 sm:px-3 sm:py-4"
              key={title}
            >
              <Icon
                aria-hidden="true"
                className="shrink-0 text-obsidian"
                size={20}
                strokeWidth={1.6}
              />
              <span className="min-w-0">
                <span className="block text-[0.62rem] font-semibold leading-tight text-obsidian sm:text-xs">
                  {title}
                </span>
                <span className="mt-0.5 block text-[0.53rem] leading-tight text-ink-muted sm:text-[0.62rem]">
                  {detail}
                </span>
              </span>
            </li>
          ))}
        </ul>
    </section>
  )
}
