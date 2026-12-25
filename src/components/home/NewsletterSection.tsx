import { useState, type FormEvent } from 'react'
import { PageContainer } from '../layout/PageContainer'
import { BodyText, Eyebrow, SectionTitle } from '../ui'

export function NewsletterSection() {
  const [notice, setNotice] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice('Newsletter sign-up will be available soon.')
  }

  return (
    <section
      aria-labelledby="newsletter-title"
      className="scroll-reveal border-y border-border bg-[#eee8de]/80 py-16 backdrop-blur-md sm:py-20"
    >
      <PageContainer className="text-center">
        <Eyebrow>Notes from ZaroClassic</Eyebrow>
        <SectionTitle
          className="mt-3 text-3xl sm:text-4xl"
          id="newsletter-title"
        >
          A little more considered.
        </SectionTitle>
        <BodyText className="mx-auto mt-3 max-w-lg">
          New collections, thoughtful edits, and occasional notes from the
          world of ZaroClassic.
        </BodyText>
        <form
          className="mx-auto mt-7 flex max-w-lg flex-col gap-3 sm:flex-row"
          onSubmit={handleSubmit}
        >
          <label className="sr-only" htmlFor="newsletter-email">
            Email address
          </label>
          <input
            autoComplete="email"
            className="glass-input h-12 min-w-0 flex-1 border px-4 text-sm text-obsidian placeholder:text-ink-muted focus:outline-none"
            id="newsletter-email"
            name="email"
            placeholder="Your email address"
            required
            type="email"
          />
          <button
            className="glass-button glass-button-dark min-h-12 px-6 text-xs font-semibold uppercase tracking-[0.12em] transition-colors"
            type="submit"
          >
            Join the list
          </button>
        </form>
        <p aria-live="polite" className="mt-3 min-h-5 text-xs text-ink-muted">
          {notice}
        </p>
      </PageContainer>
    </section>
  )
}
