import { useId, type InputHTMLAttributes } from 'react'

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  hint?: string
  error?: string
}

export function Input({
  label,
  hint,
  error,
  id,
  className = '',
  ...props
}: InputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const hintId = `${inputId}-hint`
  const errorId = `${inputId}-error`
  const describedBy = [hint && !error ? hintId : null, error ? errorId : null]
    .filter(Boolean)
    .join(' ')

  return (
    <div className="grid gap-2">
      <label
        className="text-xs font-medium uppercase tracking-[0.12em] text-ink-muted"
        htmlFor={inputId}
      >
        {label}
      </label>
      <input
        className={`min-h-12 w-full rounded-sm border border-border bg-white/50 px-4 text-sm text-obsidian placeholder:text-ink-muted focus:border-obsidian focus:outline-none ${className}`}
        id={inputId}
        aria-describedby={describedBy || undefined}
        aria-invalid={error ? true : undefined}
        {...props}
      />
      {hint && !error && (
        <p className="text-xs leading-relaxed text-ink-muted" id={hintId}>
          {hint}
        </p>
      )}
      {error && (
        <p className="text-xs leading-relaxed text-red-800" id={errorId}>
          {error}
        </p>
      )}
    </div>
  )
}
