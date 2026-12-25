import { LoaderCircle } from 'lucide-react'

type LoadingProps = {
  label?: string
}

export function Loading({ label = 'Loading' }: LoadingProps) {
  return (
    <div
      aria-busy="true"
      className="flex items-center justify-center gap-3 py-12 text-sm text-ink-muted"
      role="status"
    >
      <LoaderCircle
        aria-hidden="true"
        className="size-5 motion-safe:animate-spin"
        strokeWidth={1.7}
      />
      <span>{label}</span>
    </div>
  )
}
