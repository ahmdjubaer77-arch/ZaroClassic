import { Link } from 'react-router-dom'
import { BodyText, DisplayTitle, Eyebrow } from '../components/ui'
import { PageContainer } from '../components/layout/PageContainer'

export function NotFoundPage() {
  return (
    <PageContainer className="py-20 sm:py-28" size="reading">
      <Eyebrow className="mb-5">404 / Page not found</Eyebrow>
      <DisplayTitle>This page isn&apos;t here.</DisplayTitle>
      <BodyText className="mt-6 max-w-xl">
        The link may be out of date, or the page may have moved.
      </BodyText>
      <Link
        className="mt-8 inline-flex min-h-11 items-center justify-center rounded-sm border border-border px-5 py-3 text-sm font-medium tracking-wide text-obsidian transition-colors duration-200 hover:border-obsidian"
        to="/"
      >
        Return to the storefront
      </Link>
    </PageContainer>
  )
}
