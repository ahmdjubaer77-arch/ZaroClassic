import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  UserRound,
} from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { authRequest, getAuthErrorMessage } from '../lib/authApi'

type AuthInputProps = {
  id: string
  label: string
  icon: LucideIcon
  type?: 'text' | 'email' | 'password'
  autoComplete: string
  required?: boolean
  minLength?: number
  visible?: boolean
  onToggleVisibility?: () => void
}

function AuthInput({
  id,
  label,
  icon: Icon,
  type = 'text',
  autoComplete,
  required = true,
  minLength,
  visible = false,
  onToggleVisibility,
}: AuthInputProps) {
  const inputType = type === 'password' && visible ? 'text' : type

  return (
    <div className="auth-input-wrap">
      <label className="sr-only" htmlFor={id}>
        {label}
      </label>
      <Icon aria-hidden="true" className="auth-input-icon" size={18} />
      <input
        autoComplete={autoComplete}
        className="auth-input"
        id={id}
        minLength={minLength}
        name={id}
        placeholder={label}
        required={required}
        type={inputType}
      />
      {onToggleVisibility && (
        <button
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          className="auth-password-toggle"
          onClick={onToggleVisibility}
          type="button"
        >
          {visible ? (
            <EyeOff aria-hidden="true" size={17} />
          ) : (
            <Eye aria-hidden="true" size={17} />
          )}
        </button>
      )}
    </div>
  )
}

function AuthBrand() {
  return (
    <div className="auth-brand" aria-label="ZaroClassic Men's essentials">
      <svg
        aria-hidden="true"
        className="h-8 w-14 text-obsidian"
        fill="none"
        viewBox="0 0 70 40"
      >
        <path d="M3 38h13L43 2H30L3 38Z" fill="currentColor" />
        <path d="M29 38h15L62 21H47L29 38Z" fill="currentColor" />
      </svg>
      <span className="mt-2 text-[1.05rem] font-bold leading-none tracking-[0.12em] text-obsidian">
        ZAROCLASSIC
      </span>
      <span className="mt-1.5 text-[0.55rem] font-medium uppercase tracking-[0.24em] text-ink-muted">
        Men&apos;s essentials
      </span>
    </div>
  )
}

function AuthDivider({ label }: { label: string }) {
  return (
    <div className="auth-divider" aria-hidden="true">
      <span />
      <span>{label}</span>
      <span />
    </div>
  )
}

function SocialAuthButtons({
  onUnavailable,
}: {
  onUnavailable: (provider: string) => void
}) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <button
        className="auth-social-button"
        onClick={() => onUnavailable('Google')}
        type="button"
      >
        <span aria-hidden="true" className="font-bold text-[#4285f4]">
          G
        </span>
        <span>Google</span>
      </button>
      <button
        className="auth-social-button"
        onClick={() => onUnavailable('Apple')}
        type="button"
      >
        <span>Apple</span>
      </button>
    </div>
  )
}

function AuthFeedback({
  message,
  success = false,
}: {
  message: string
  success?: boolean
}) {
  if (!message) return null

  return (
    <p
      aria-live="polite"
      className={`auth-feedback${success ? ' auth-feedback-success' : ''}`}
      role="status"
    >
      {message}
    </p>
  )
}

function LoginPanel() {
  const navigate = useNavigate()
  const [passwordVisible, setPasswordVisible] = useState(false)
  const [remember, setRemember] = useState(true)
  const [feedback, setFeedback] = useState('')
  const [feedbackSuccess, setFeedbackSuccess] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    const formData = new FormData(event.currentTarget)
    setIsSubmitting(true)
    setFeedback('')
    setFeedbackSuccess(false)

    try {
      await authRequest('/auth/login', {
        email: String(formData.get('login-email') ?? ''),
        password: String(formData.get('login-password') ?? ''),
      })
      navigate('/', { replace: true })
    } catch (error) {
      setFeedback(getAuthErrorMessage(error, 'Sign-in failed. Please try again.'))
      setFeedbackSuccess(false)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section aria-labelledby="login-title" className="auth-card" id="login">
      <AuthBrand />
      <div className="auth-intro">
        <h1 className="font-display text-4xl font-normal leading-tight tracking-[-0.04em] sm:text-[2.5rem]" id="login-title">
          Login
        </h1>
        <p>Welcome back! Sign in to your account.</p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        <AuthInput
          autoComplete="email"
          icon={Mail}
          id="login-email"
          label="Email address"
          type="email"
        />
        <AuthInput
          autoComplete="current-password"
          icon={Lock}
          id="login-password"
          label="Password"
          onToggleVisibility={() => setPasswordVisible((visible) => !visible)}
          type="password"
          visible={passwordVisible}
        />

        <div className="flex items-center justify-between gap-3 text-xs">
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              checked={remember}
              className="size-4 accent-obsidian"
              onChange={(event) => setRemember(event.currentTarget.checked)}
              type="checkbox"
            />
            Remember me
          </label>
          <button
            className="font-medium underline underline-offset-4"
            onClick={async () => {
              const loginForm = document.querySelector<HTMLFormElement>('#login form')
              if (!loginForm) {
                setFeedback('Unable to access the login form. Please refresh the page.')
                return
              }
              const email = new FormData(loginForm).get('login-email')
              if (typeof email !== 'string' || !email.trim()) {
                setFeedback('Enter your email address first to request a reset link.')
                return
              }

              setIsSubmitting(true)
              setFeedback('')
              setFeedbackSuccess(false)
              try {
                const result = await authRequest('/auth/password/forgot', {
                  email,
                })
                setFeedback(result.data?.message ?? 'If an account exists, reset instructions will be sent.')
                setFeedbackSuccess(true)
              } catch (error) {
                setFeedback(
                  getAuthErrorMessage(
                    error,
                    'Password reset request failed. Please try again.',
                  ),
                )
                setFeedbackSuccess(false)
              } finally {
                setIsSubmitting(false)
              }
            }}
            type="button"
            disabled={isSubmitting}
          >
            Forgot password?
          </button>
        </div>

        <button className="auth-submit-button" disabled={isSubmitting} type="submit">
          {isSubmitting ? 'Signing in…' : 'Log In'}
          <ArrowRight aria-hidden="true" size={17} />
        </button>
        <AuthFeedback message={feedback} success={feedbackSuccess} />
      </form>

      <AuthDivider label="Or continue with" />
      <SocialAuthButtons
        onUnavailable={(provider) =>
          setFeedback(`${provider} sign-in is not connected yet.`)
        }
      />
      <p className="auth-switch-prompt">
        Don&apos;t have an account?
        <Link to="/register">Create Account</Link>
      </p>
    </section>
  )
}

function RegisterPanel() {
  const navigate = useNavigate()
  const [passwordVisible, setPasswordVisible] = useState(false)
  const [confirmVisible, setConfirmVisible] = useState(false)
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [feedbackSuccess, setFeedbackSuccess] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return
    const formData = new FormData(event.currentTarget)
    const name = String(formData.get('register-name') ?? '').trim()
    const email = String(formData.get('register-email') ?? '').trim()
    const password = String(formData.get('register-password') ?? '')
    const confirmPassword = String(
      formData.get('register-confirm-password') ?? '',
    )

    if (password !== confirmPassword) {
      setFeedback('The passwords do not match.')
      return
    }

    if (!termsAccepted) {
      setFeedback('Please agree to the Terms of Service and Privacy Policy.')
      return
    }

    if (password.length < 12) {
      setFeedback('Password must be at least 12 characters.')
      return
    }

    setIsSubmitting(true)
    setFeedback('')
    setFeedbackSuccess(false)
    try {
      await authRequest('/auth/register', { name, email, password })
      navigate('/', { replace: true })
    } catch (error) {
      setFeedback(
        getAuthErrorMessage(error, 'Account creation failed. Please try again.'),
      )
      setFeedbackSuccess(false)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section
      aria-labelledby="register-title"
      className="auth-card"
      id="create-account"
    >
      <AuthBrand />
      <div className="auth-intro">
        <h1 className="font-display text-4xl font-normal leading-tight tracking-[-0.04em] sm:text-[2.5rem]" id="register-title">
          Create Account
        </h1>
        <p>Join ZaroClassic and start your style journey.</p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        <AuthInput
          autoComplete="name"
          icon={UserRound}
          id="register-name"
          label="Full Name"
        />
        <AuthInput
          autoComplete="email"
          icon={Mail}
          id="register-email"
          label="Email address"
          type="email"
        />
        <AuthInput
          autoComplete="new-password"
          icon={Lock}
          id="register-password"
          label="Password"
          minLength={12}
          onToggleVisibility={() => setPasswordVisible((visible) => !visible)}
          type="password"
          visible={passwordVisible}
        />
        <AuthInput
          autoComplete="new-password"
          icon={Lock}
          id="register-confirm-password"
          label="Confirm Password"
          minLength={12}
          onToggleVisibility={() => setConfirmVisible((visible) => !visible)}
          type="password"
          visible={confirmVisible}
        />

        <div className="flex items-start gap-2.5 text-[0.72rem] leading-5 text-obsidian">
          <input
            checked={termsAccepted}
            className="mt-0.5 size-4 shrink-0 accent-obsidian"
            id="register-terms"
            onChange={(event) => setTermsAccepted(event.currentTarget.checked)}
            type="checkbox"
          />
          <p>
            <label className="cursor-pointer" htmlFor="register-terms">
            I agree to the{' '}
            </label>
            <button
              className="font-semibold underline underline-offset-2"
              onClick={() =>
                setFeedback('Terms of Service are not available yet.')
              }
              type="button"
            >
              Terms of Service
            </button>{' '}
            and{' '}
            <button
              className="font-semibold underline underline-offset-2"
              onClick={() =>
                setFeedback('Privacy Policy is not available yet.')
              }
              type="button"
            >
              Privacy Policy
            </button>
            .
          </p>
        </div>

        <button className="auth-submit-button" disabled={isSubmitting} type="submit">
          {isSubmitting ? 'Creating account…' : 'Create Account'}
          <ArrowRight aria-hidden="true" size={17} />
        </button>
        <AuthFeedback message={feedback} success={feedbackSuccess} />
      </form>

      <AuthDivider label="Or sign up with" />
      <SocialAuthButtons
        onUnavailable={(provider) =>
          setFeedback(`${provider} sign-in is not connected yet.`)
        }
      />
      <p className="auth-switch-prompt">
        Already have an account?
        <Link to="/login">Log In</Link>
      </p>
    </section>
  )
}

function AuthPageLayout({ children }: { children: ReactNode }) {
  return (
    <main className="auth-page">
      <div className="auth-single-panel">
        <Link className="auth-back-link" to="/">
          <ArrowLeft aria-hidden="true" size={15} />
          Back to shop
        </Link>
        {children}
      </div>
    </main>
  )
}

export function LoginPage() {
  return (
    <AuthPageLayout>
      <LoginPanel />
    </AuthPageLayout>
  )
}

export function RegisterPage() {
  return (
    <AuthPageLayout>
      <RegisterPanel />
    </AuthPageLayout>
  )
}
