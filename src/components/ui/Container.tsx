import type { HTMLAttributes } from 'react'

type ContainerSize = 'reading' | 'wide' | 'full'

type ContainerProps = HTMLAttributes<HTMLDivElement> & {
  size?: ContainerSize
}

const sizes: Record<ContainerSize, string> = {
  reading: 'max-w-3xl',
  wide: 'max-w-7xl',
  full: 'max-w-none',
}

export function Container({
  size = 'wide',
  className = '',
  ...props
}: ContainerProps) {
  return (
    <div
      className={`mx-auto w-full px-5 sm:px-8 lg:px-12 ${sizes[size]} ${className}`}
      {...props}
    />
  )
}
