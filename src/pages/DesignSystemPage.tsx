import { ArrowUpRight } from 'lucide-react'
import {
  Badge,
  BodyText,
  Button,
  Container,
  DisplayTitle,
  Eyebrow,
  Input,
  SectionTitle,
} from '../components/ui'

const colors = [
  { name: 'Obsidian', value: '#171717', color: '#171717' },
  { name: 'Ivory', value: '#F5F2EC', color: '#F5F2EC' },
  { name: 'Sand', value: '#B49A7B', color: '#B49A7B' },
  { name: 'Stone', value: '#77766F', color: '#77766F' },
  { name: 'Border', value: '#E5E0D7', color: '#E5E0D7' },
]

export function DesignSystemPage() {
  return (
    <Container className="py-16 sm:py-24">
      <section aria-labelledby="page-title" className="max-w-3xl pb-16 sm:pb-24">
        <Eyebrow className="mb-6">ZaroClassic / Design language</Eyebrow>
        <DisplayTitle id="page-title">
          Timeless style,
          <br />
          considered by design.
        </DisplayTitle>
        <BodyText className="mt-6 max-w-xl">
          A considered visual foundation for modern menswear: quiet colors,
          editorial typography, and details made to last.
        </BodyText>
      </section>

      <section
        aria-labelledby="palette-title"
        className="border-t border-border py-12 sm:py-16"
        id="palette"
      >
        <div className="mb-8 grid gap-3 sm:grid-cols-[1fr_2fr] sm:items-end">
          <Eyebrow>01 / Color</Eyebrow>
          <div>
            <SectionTitle id="palette-title">A grounded palette</SectionTitle>
            <BodyText className="mt-2">
              Warm neutrals and a deep, versatile anchor.
            </BodyText>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {colors.map((color) => (
            <div key={color.name}>
              <div
                aria-label={`${color.name} color swatch`}
                className="h-28 rounded-sm border border-border sm:h-36"
                role="img"
                style={{ backgroundColor: color.color }}
              />
              <div className="mt-3 flex items-baseline justify-between gap-2 text-xs">
                <span className="font-medium text-obsidian">{color.name}</span>
                <span className="font-mono text-ink-muted">{color.value}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="type-title"
        className="border-t border-border py-12 sm:py-16"
        id="type"
      >
        <div className="mb-8 grid gap-3 sm:grid-cols-[1fr_2fr] sm:items-end">
          <Eyebrow>02 / Typography</Eyebrow>
          <div>
            <SectionTitle id="type-title">Editorial, never ornate</SectionTitle>
            <BodyText className="mt-2">
              Playfair Display brings character to headlines; DM Sans keeps
              everyday reading clear.
            </BodyText>
          </div>
        </div>
        <div className="grid gap-8 border-y border-border py-8 sm:grid-cols-2 sm:gap-12 sm:py-10">
          <div>
            <Eyebrow className="mb-4">Playfair Display / Headings</Eyebrow>
            <p className="font-display text-4xl leading-tight tracking-[-0.03em] sm:text-5xl">
              Made for the everyday.
            </p>
            <p className="mt-3 text-xs text-ink-muted">Regular / 48 px</p>
          </div>
          <div>
            <Eyebrow className="mb-4">DM Sans / Body</Eyebrow>
            <p className="max-w-md text-base leading-7 text-obsidian">
              Thoughtful essentials, refined fabrics, and considered fits for
              wherever the day takes you.
            </p>
            <p className="mt-3 text-xs text-ink-muted">Regular / 16 px</p>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="components-title"
        className="border-t border-border py-12 sm:py-16"
        id="components"
      >
        <div className="mb-8 grid gap-3 sm:grid-cols-[1fr_2fr] sm:items-end">
          <Eyebrow>03 / Components</Eyebrow>
          <div>
            <SectionTitle id="components-title">Quietly consistent</SectionTitle>
            <BodyText className="mt-2">
              Reusable building blocks with clear states and restrained detail.
            </BodyText>
          </div>
        </div>
        <div className="grid gap-10 border-y border-border py-8 sm:grid-cols-2 sm:gap-12 sm:py-10">
          <div className="grid content-start gap-5">
            <Eyebrow>Buttons</Eyebrow>
            <div className="flex flex-wrap items-center gap-3">
              <Button>
                Primary action <ArrowUpRight aria-hidden="true" size={16} />
              </Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="quiet">Quiet</Button>
            </div>
          </div>
          <div className="grid content-start gap-5">
            <Eyebrow>Badges</Eyebrow>
            <div className="flex flex-wrap items-center gap-3">
              <Badge>New arrival</Badge>
              <Badge tone="sand">Limited edit</Badge>
              <Badge tone="outline">In stock</Badge>
            </div>
          </div>
          <div className="sm:col-span-2">
            <Input
              autoComplete="email"
              label="Email address"
              name="email"
              placeholder="you@example.com"
              type="email"
              hint="A labeled, keyboard-accessible field with optional supporting text."
            />
          </div>
        </div>
      </section>

      <section aria-labelledby="container-title" className="border-t border-border py-12 sm:py-16">
        <div className="grid gap-3 sm:grid-cols-[1fr_2fr] sm:items-start">
          <Eyebrow>04 / Layout</Eyebrow>
          <div>
            <SectionTitle id="container-title">Room to breathe</SectionTitle>
            <BodyText className="mt-2 max-w-xl">
              A shared responsive container keeps page edges aligned while
              preserving generous whitespace across screen sizes.
            </BodyText>
          </div>
        </div>
      </section>
    </Container>
  )
}
