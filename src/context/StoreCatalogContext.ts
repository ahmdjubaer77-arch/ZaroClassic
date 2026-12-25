import { createContext } from 'react'
import type { StorefrontCategory, StorefrontProduct } from '../lib/storefrontApi'

export type StoreCatalogValue = {
  products: StorefrontProduct[]
  categories: StorefrontCategory[]
  isLoading: boolean
  error: string
  refresh: () => Promise<void>
}

export const StoreCatalogContext = createContext<StoreCatalogValue | null>(null)
