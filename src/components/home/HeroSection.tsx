import { ArrowDown, ArrowRight, Play } from 'lucide-react'
import { Link } from 'react-router-dom'
import { homepageHeroImage } from '../../data/homepage'
import { PageContainer } from '../layout/PageContainer'
import { BenefitsSection } from './BenefitsSection'

export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[44rem] items-center overflow-hidden bg-obsidian text-ivory sm:min-h-[52rem] lg:min-h-[100svh]"
    >
      <img
        alt="A modern menswear look in warm evening light"
        className="absolute inset-0 -z-20 size-full object-cover object-[center_38%] motion-safe:animate-[hero-image-in_1.2s_ease-out_both]"
        fetchPriority="high"
        src={homepageHeroImage}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-r from-obsidian/80 via-obsidian/35 to-obsidian/5"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-10 h-[42%] bg-gradient-to-t from-ivory via-ivory/65 to-transparent"
      />
      <PageContainer
        className="relative z-10 px-6 pb-44 pt-32 sm:px-12 sm:pb-48 sm:pt-40 lg:px-[6%] lg:py-0"
        size="full"
      >
        <div className="max-w-3xl">
          <p className="mb-5 text-[0.62rem] font-semibold uppercase tracking-[0.28em] text-ivory/85 sm:mb-7">
            ZaroClassic &nbsp; / &nbsp; The modern uniform
          </p>
          <h1
            className="font-display text-5xl font-normal leading-[0.98] tracking-[-0.055em] text-ivory sm:text-7xl lg:text-[5.8rem]"
            id="hero-title"
          >
            Less, but better.
          </h1>
          <p className="mt-5 max-w-md text-sm leading-6 text-ivory/90 sm:mt-7 sm:text-base sm:leading-7">
            Considered essentials for the modern man.
          </p>
          <div className="mt-7 flex flex-wrap gap-3 sm:mt-9">
            <Link
              className="glass-button glass-button-light group inline-flex min-h-12 items-center gap-3 rounded-full px-7 py-3 text-[0.68rem] font-semibold tracking-[0.02em]"
              to="/collections"
            >
              Explore the Collection
              <ArrowRight aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" size={15} />
            </Link>
            <Link
              className="glass-button glass-button-ghost inline-flex min-h-12 items-center gap-2 rounded-full px-6 py-3 text-[0.68rem] font-semibold tracking-[0.02em]"
              to="/collections"
            >
              <Play aria-hidden="true" fill="currentColor" size={13} />
              Watch Lookbook
            </Link>
          </div>
        </div>
      </PageContainer>
      <a
        aria-label="Scroll to shop by category"
        className="glass-icon-button absolute bottom-28 right-6 hidden size-11 items-center justify-center text-obsidian sm:flex lg:right-[6%]"
        href="#categories"
      >
        <ArrowDown aria-hidden="true" size={17} />
      </a>
      <div className="absolute inset-x-0 bottom-5 z-10">
        <BenefitsSection />
      </div>
    </section>
  )
}
