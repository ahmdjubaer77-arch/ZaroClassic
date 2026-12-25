import {
  ArrowRight,
  Feather,
  Layers,
  Play,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { campaignImage } from '../../data/homepage'
import { PageContainer } from '../layout/PageContainer'

export function CampaignSection() {
  return (
    <section
      aria-labelledby="campaign-title"
      className="scroll-reveal py-4 sm:py-6 lg:py-8"
    >
      <PageContainer>
        <div className="campaign-panel group relative isolate min-h-[35rem] overflow-hidden rounded-[2.25rem] bg-obsidian text-ivory sm:min-h-[37rem]">
          <div aria-hidden="true" className="absolute inset-0">
            <img
              alt=""
              className="size-full object-cover object-[62%_center] transition-transform duration-1000 group-hover:scale-[1.025]"
              loading="lazy"
              src={campaignImage}
            />
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(13,14,14,0.9)_0%,rgba(13,14,14,0.72)_38%,rgba(13,14,14,0.3)_72%,rgba(13,14,14,0.08)_100%)]" />
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian/75 via-obsidian/15 to-transparent" />
          </div>

          <div className="relative z-10 flex min-h-[35rem] flex-col justify-end px-6 pb-7 pt-14 sm:min-h-[37rem] sm:px-10 sm:pb-9 sm:pt-16 lg:px-16 lg:pb-10">
            <div className="max-w-3xl">
              <span className="glass-panel-dark inline-flex min-h-9 items-center gap-2 rounded-full px-4 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-ivory">
                <Sparkles aria-hidden="true" size={15} strokeWidth={1.6} />
                The essentials
              </span>
              <h2
                className="mt-5 font-display text-5xl font-normal leading-[0.98] tracking-[-0.045em] text-ivory sm:text-6xl lg:text-7xl"
                id="campaign-title"
              >
                Built to <em className="font-normal">Last.</em>
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-ivory/85 sm:text-lg">
                Refined fabrics. Timeless fits. Everyday confidence.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  className="glass-button glass-button-light group inline-flex min-h-12 items-center gap-3 rounded-full px-6 py-3 text-xs font-semibold sm:text-sm"
                  to="/collections"
                >
                  Explore the collection
                  <ArrowRight
                    aria-hidden="true"
                    className="transition-transform group-hover:translate-x-1"
                    size={16}
                  />
                </Link>
                <Link
                  className="glass-button glass-button-ghost inline-flex min-h-12 items-center gap-3 rounded-full px-5 py-3 text-xs font-medium text-ivory sm:text-sm"
                  to="/collections"
                >
                  <span className="inline-flex size-7 items-center justify-center rounded-full border border-white/55">
                    <Play
                      aria-hidden="true"
                      className="ml-0.5"
                      size={13}
                      fill="currentColor"
                    />
                  </span>
                  Watch lookbook
                </Link>
              </div>
            </div>

            <div className="mt-10 flex flex-wrap items-end justify-between gap-6 border-t border-white/20 pt-5 sm:mt-12 sm:pt-6">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-3 sm:gap-x-6">
                <div className="flex items-center gap-2.5 text-[0.66rem] font-medium text-ivory/90 sm:text-xs">
                  <Layers aria-hidden="true" size={20} strokeWidth={1.4} />
                  <span>Premium fabric</span>
                </div>
                <span aria-hidden="true" className="hidden h-8 w-px bg-white/25 sm:block" />
                <div className="flex items-center gap-2.5 text-[0.66rem] font-medium text-ivory/90 sm:text-xs">
                  <Feather aria-hidden="true" size={19} strokeWidth={1.4} />
                  <span>All-day comfort</span>
                </div>
                <span aria-hidden="true" className="hidden h-8 w-px bg-white/25 sm:block" />
                <div className="flex items-center gap-2.5 text-[0.66rem] font-medium text-ivory/90 sm:text-xs">
                  <ShieldCheck aria-hidden="true" size={19} strokeWidth={1.4} />
                  <span>Built for daily wear</span>
                </div>
              </div>

              <div
                aria-hidden="true"
                className="flex items-center gap-2"
              >
                <span className="h-1.5 w-8 rounded-full bg-ivory" />
                <span className="size-1.5 rounded-full bg-ivory/45" />
                <span className="size-1.5 rounded-full bg-ivory/45" />
              </div>
            </div>
          </div>
        </div>
      </PageContainer>
    </section>
  )
}
