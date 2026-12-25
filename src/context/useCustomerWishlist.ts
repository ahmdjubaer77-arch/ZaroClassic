import { useContext } from 'react'
import { CustomerWishlistContext } from './CustomerWishlistContext'

export function useCustomerWishlist() {
  const context = useContext(CustomerWishlistContext)

  if (!context) {
    throw new Error(
      'useCustomerWishlist must be used within a CustomerWishlistProvider.',
    )
  }

  return context
}
