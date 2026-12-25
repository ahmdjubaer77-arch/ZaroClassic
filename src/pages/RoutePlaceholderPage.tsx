import { Link } from 'react-router-dom'
import { BodyText, DisplayTitle, Eyebrow } from '../components/ui'
import { PageContainer } from '../components/layout/PageContainer'

type RoutePlaceholderPageProps = {
  eyebrow: string
  title: string
  description: string
  actionLabel?: string
  actionTo?: string
}

export function RoutePlaceholderPage({
  eyebrow,
  title,
  description,
  actionLabel = 'Explore the shop',
  actionTo = '/shop',
}: RoutePlaceholderPageProps) {
  return (
    <PageContainer className="py-20 sm:py-28" size="reading">
      <Eyebrow className="mb-5">{eyebrow}</Eyebrow>
      <DisplayTitle>{title}</DisplayTitle>
      <BodyText className="mt-6 max-w-xl">{description}</BodyText>
      <Link
        className="mt-8 inline-flex min-h-11 items-center justify-center rounded-sm border border-border px-5 py-3 text-sm font-medium tracking-wide text-obsidian transition-colors duration-200 hover:border-obsidian"
        to={actionTo}
      >
        {actionLabel}
      </Link>
    </PageContainer>
  )
}
