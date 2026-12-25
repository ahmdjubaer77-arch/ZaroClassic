import type { HTMLAttributes } from 'react'

type BadgeTone = 'neutral' | 'sand' | 'outline'

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: BadgeTone
}

const tones: Record<BadgeTone, string> = {
  neutral: 'border-transparent bg-obsidian text-ivory',
  sand: 'border-transparent bg-sand/25 text-obsidian',
  outline: 'border-border bg-transparent text-ink-muted',
}

export function Badge({
  tone = 'neutral',
  className = '',
  ...props
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.14em] ${tones[tone]} ${className}`}
      {...props}
    />
  )
}
