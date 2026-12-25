import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BodyText, Eyebrow, SectionTitle } from '../ui'

type SectionHeadingProps = {
  eyebrow?: string
  title: string
  titleId?: string
  compact?: boolean
  description?: string
  actionLabel?: string
  actionTo?: string
}

export function SectionHeading({
  eyebrow,
  title,
  titleId,
  compact = false,
  description,
  actionLabel,
  actionTo,
}: SectionHeadingProps) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-4 sm:mb-5">
      <div className="max-w-2xl">
        {eyebrow && <Eyebrow className="mb-1.5">{eyebrow}</Eyebrow>}
        <SectionTitle id={titleId} scale={compact ? 'compact' : 'default'}>
          {title}
        </SectionTitle>
        {description && <BodyText className="mt-3">{description}</BodyText>}
      </div>
      {actionLabel && actionTo && (
        <Link
          className="glass-button glass-button-light group inline-flex items-center gap-2 rounded-full border border-border px-5 py-3 text-xs font-semibold normal-case tracking-normal text-obsidian"
          to={actionTo}
        >
          {actionLabel}
          <ArrowRight
            aria-hidden="true"
            className="transition-transform duration-200 group-hover:translate-x-1"
            size={15}
          />
        </Link>
      )}
    </div>
  )
}
