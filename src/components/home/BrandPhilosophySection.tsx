import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageContainer } from '../layout/PageContainer'
import { BodyText, Eyebrow, SectionTitle } from '../ui'

export function BrandPhilosophySection() {
  return (
    <section
      aria-labelledby="philosophy-title"
      className="scroll-reveal py-20 sm:py-28 lg:py-36"
    >
      <PageContainer className="grid gap-8 md:grid-cols-2 md:items-end md:gap-16">
        <div>
          <Eyebrow className="mb-5">The ZaroClassic philosophy</Eyebrow>
          <SectionTitle
            className="max-w-xl text-5xl leading-[1.04] sm:text-6xl lg:text-7xl"
            id="philosophy-title"
          >
            Quiet confidence. Lasting by design.
          </SectionTitle>
        </div>
        <div className="max-w-lg md:justify-self-end">
          <BodyText>
            We believe getting dressed should feel effortless. So we focus on
            the pieces you reach for again: considered fabrics, reliable fits,
            and details that earn their place in your wardrobe.
          </BodyText>
          <Link
            className="group mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-obsidian"
            to="/about"
          >
            Our story
            <ArrowRight
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-1"
              size={15}
            />
          </Link>
        </div>
      </PageContainer>
    </section>
  )
}
