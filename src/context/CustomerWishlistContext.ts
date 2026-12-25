import { createContext } from 'react'

export type CustomerWishlistContextValue = {
  slugs: string[]
  isLoading: boolean
  pendingSlugs: string[]
  toggleWishlist: (slug: string) => Promise<void>
  refreshWishlist: () => Promise<void>
}

export const CustomerWishlistContext =
  createContext<CustomerWishlistContextValue | null>(null)
