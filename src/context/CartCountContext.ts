import { createContext } from 'react'
import type { StorefrontProduct } from '../lib/storefrontApi'

export type CartItem = {
  productSlug: string
  color: string
  size: string
  quantity: number
}

export type CartLine = CartItem & {
  id: string
  product: StorefrontProduct
  availableStock: number
}

export type CartCountContextValue = {
  cartLines: CartLine[]
  itemCount: number
  estimatedSubtotal: number
  isCartOpen: boolean
  notice: string
  addItem: (
    productSlug: string,
    color: string,
    size: string,
    quantity?: number,
  ) => void
  updateQuantity: (lineId: string, quantity: number) => void
  removeItem: (lineId: string) => void
  clearCart: () => void
  clearNotice: () => void
  openCart: () => void
  closeCart: () => void
}

export const CartCountContext =
  createContext<CartCountContextValue | null>(null)
