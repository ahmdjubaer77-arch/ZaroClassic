import { useCallback, useEffect, useRef, useState, type PropsWithChildren } from 'react'
import { getStoreCatalog, type StorefrontCategory, type StorefrontProduct } from '../lib/storefrontApi'
import { StoreCatalogContext } from './StoreCatalogContext'

export function StoreCatalogProvider({ children }: PropsWithChildren) {
  const [products, setProducts] = useState<StorefrontProduct[]>([])
  const [categories, setCategories] = useState<StorefrontCategory[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const requestId = useRef(0)

  const loadCatalog = useCallback(async (currentRequestId: number) => {
    try {
      const catalog = await getStoreCatalog()
      if (currentRequestId !== requestId.current) return
      setProducts(catalog.products)
      setCategories(catalog.categories)
    } catch (caughtError) {
      if (currentRequestId !== requestId.current) return
      const message =
        caughtError instanceof Error
          ? caughtError.message
          : 'The store catalog could not be loaded.'
      setError(message)
      console.error('Could not load the storefront catalog.', caughtError)
    } finally {
      if (currentRequestId === requestId.current) setIsLoading(false)
    }
  }, [])

  const refresh = useCallback(async () => {
    const currentRequestId = ++requestId.current
    setIsLoading(true)
    setError('')
    await loadCatalog(currentRequestId)
  }, [loadCatalog])

  useEffect(() => {
    const currentRequestId = ++requestId.current
    void loadCatalog(currentRequestId)
    return () => {
      if (currentRequestId === requestId.current) requestId.current += 1
    }
  }, [loadCatalog])

  return (
    <StoreCatalogContext.Provider
      value={{ products, categories, isLoading, error, refresh }}
    >
      {children}
    </StoreCatalogContext.Provider>
  )
}
