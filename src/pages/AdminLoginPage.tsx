import { ArrowRight, LoaderCircle, ShieldCheck } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Input } from '../components/ui/Input'
import { AdminApiError, loginAdmin } from '../lib/adminApi'

export function AdminLoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return
    setError('')
    setIsSubmitting(true)
    try {
      await loginAdmin(email.trim(), password)
      const state = location.state as { from?: string } | null
      const destination =
        state?.from?.startsWith('/admin/') && state.from !== '/admin/login'
          ? state.from
          : '/admin'
      navigate(destination, { replace: true })
    } catch (caughtError) {
      setError(
        caughtError instanceof AdminApiError && caughtError.status === 401
          ? 'Email or password is incorrect.'
          : caughtError instanceof Error
            ? caughtError.message
            : 'Could not sign in. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="grid min-h-screen bg-[#f4f1eb] lg:grid-cols-[minmax(0,1.1fr)_minmax(400px,0.9fr)]">
      <section className="relative hidden min-h-screen overflow-hidden bg-[#1d1c19] p-12 text-[#f7f4ed] lg:flex lg:flex-col lg:justify-between xl:p-20">
        <div className="absolute inset-0 opacity-30">
          <img
            alt=""
            className="h-full w-full object-cover"
            src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1800&q=85"
          />
          <span className="absolute inset-0 bg-gradient-to-br from-black/60 via-black/25 to-black/65" />
        </div>
        <div className="relative z-10 flex items-center gap-3">
          <span className="grid size-11 place-items-center border border-white/35 text-xs tracking-[0.18em]">
            ZC
          </span>
          <span className="text-xs font-medium tracking-[0.18em]">ZAROCLASSIC</span>
        </div>
        <div className="relative z-10 max-w-xl">
          <p className="mb-4 text-[0.62rem] uppercase tracking-[0.22em] text-white/65">
            The house, behind the scenes
          </p>
          <h1 className="font-display text-6xl font-normal leading-[1.06] tracking-[-0.04em] xl:text-7xl">
            Thoughtful commerce.
            <br />
            Timeless by design.
          </h1>
          <p className="mt-6 max-w-md text-sm leading-7 text-white/70">
            A considered workspace for the people shaping the ZaroClassic experience.
          </p>
        </div>
        <p className="relative z-10 text-[0.62rem] uppercase tracking-[0.16em] text-white/55">
          Private administration · Secure access
        </p>
      </section>

      <section className="flex min-h-screen flex-col justify-between px-5 py-7 sm:px-10 sm:py-10 lg:px-14 xl:px-20">
        <header className="flex items-center justify-between lg:justify-end">
          <span className="text-[0.68rem] font-semibold tracking-[0.15em] lg:hidden">
            ZAROCLASSIC / ADMIN
          </span>
          <Link className="text-xs text-ink-muted transition-colors hover:text-obsidian" to="/">
            Back to storefront
          </Link>
        </header>

        <div className="mx-auto w-full max-w-[420px] py-12">
          <div className="mb-8 grid size-12 place-items-center border border-border bg-white">
            <ShieldCheck aria-hidden="true" size={21} strokeWidth={1.5} />
          </div>
          <p className="mb-3 text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-ink-muted">
            ZaroClassic / Secure workspace
          </p>
          <h2 className="font-display text-4xl font-normal tracking-[-0.035em] sm:text-5xl">
            Welcome back.
          </h2>
          <p className="mt-3 text-sm leading-6 text-ink-muted">
            Sign in with your administrator credentials to continue.
          </p>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            <Input
              autoComplete="username"
              label="Work email"
              onChange={(event) => setEmail(event.currentTarget.value)}
              placeholder="name@zaroclassic.com"
              required
              type="email"
              value={email}
            />
            <Input
              autoComplete="current-password"
              label="Password"
              onChange={(event) => setPassword(event.currentTarget.value)}
              placeholder="Enter your password"
              required
              type="password"
              value={password}
            />
            {error && (
              <p aria-live="polite" className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900" role="alert">
                {error}
              </p>
            )}
            <button
              className="flex min-h-12 w-full items-center justify-center bg-obsidian px-5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#34332f] disabled:cursor-wait disabled:opacity-65"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? (
                <>
                  <LoaderCircle aria-hidden="true" className="mr-2 animate-spin" size={16} />
                  Signing in…
                </>
              ) : (
                <>
                  Enter workspace
                  <ArrowRight aria-hidden="true" className="ml-2" size={15} />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-xs leading-5 text-ink-muted">
            Access is limited to authorized ZaroClassic team members.
          </p>
        </div>

        <footer className="flex items-center justify-between border-t border-border pt-5 text-[0.62rem] uppercase tracking-[0.13em] text-ink-muted">
          <span>© ZaroClassic</span>
          <span>Private workspace</span>
        </footer>
      </section>
    </main>
  )
}
