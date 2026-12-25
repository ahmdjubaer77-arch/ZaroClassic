import type { HTMLAttributes } from 'react'

type TextProps = HTMLAttributes<HTMLParagraphElement>
type HeadingProps = HTMLAttributes<HTMLHeadingElement>
type SectionTitleProps = HeadingProps & {
  scale?: 'default' | 'compact'
}

export function DisplayTitle({ className = '', ...props }: HeadingProps) {
  return (
    <h1
      className={`font-display text-5xl font-normal leading-[1.05] tracking-[-0.045em] text-obsidian sm:text-6xl lg:text-7xl ${className}`}
      {...props}
    />
  )
}

export function SectionTitle({
  scale = 'default',
  className = '',
  ...props
}: SectionTitleProps) {
  const scaleClass =
    scale === 'compact'
      ? 'text-xl sm:text-2xl'
      : 'text-3xl sm:text-4xl'

  return (
    <h2
      className={`font-display ${scaleClass} font-normal leading-tight tracking-[-0.03em] text-obsidian ${className}`}
      {...props}
    />
  )
}

export function BodyText({ className = '', ...props }: TextProps) {
  return (
    <p
      className={`text-sm leading-7 text-ink-muted sm:text-base ${className}`}
      {...props}
    />
  )
}

export function Eyebrow({ className = '', ...props }: TextProps) {
  return (
    <p
      className={`text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-ink-muted ${className}`}
      {...props}
    />
  )
}
