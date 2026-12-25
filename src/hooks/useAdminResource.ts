import { useCallback, useEffect, useState } from 'react'

export function useAdminResource<T>(loader: () => Promise<T>) {
  const [version, setVersion] = useState(0)
  const [snapshot, setSnapshot] = useState<{
    loader: typeof loader
    version: number
    data: T | null
    error: string
    status: 'loading' | 'ready' | 'error'
  }>({ loader, version: 0, data: null, error: '', status: 'loading' })

  const refresh = useCallback(() => setVersion((current) => current + 1), [])

  useEffect(() => {
    let active = true
    loader()
      .then((result) => {
        if (active) {
          setSnapshot({ loader, version, data: result, error: '', status: 'ready' })
        }
      })
      .catch((caughtError: unknown) => {
        if (active) {
          setSnapshot({
            loader,
            version,
            data: null,
            error:
              caughtError instanceof Error
                ? caughtError.message
                : 'Could not load this admin data.',
            status: 'error',
          })
        }
      })
    return () => {
      active = false
    }
  }, [loader, version])

  const isCurrentRequest = snapshot.loader === loader && snapshot.version === version
  return {
    data: isCurrentRequest ? snapshot.data : null,
    error: isCurrentRequest ? snapshot.error : '',
    isLoading: !isCurrentRequest || snapshot.status === 'loading',
    refresh,
  }
}
