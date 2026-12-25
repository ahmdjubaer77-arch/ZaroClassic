import { useMemo, useState, type PropsWithChildren } from 'react'
import { productDetails } from '../data/productDetails'
import {
  CartCountContext,
  type CartItem,
  type CartLine,
} from './CartCountContext'

const CART_STORAGE_KEY = 'zaroclassic-cart-v1'

type StoredCart = {
  items: CartItem[]
  notice: string
}

function getLineId(productSlug: string, color: string, size: string) {
  return `${productSlug}::${color}::${size}`
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isPositiveSafeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
}

function readStoredCart(): StoredCart {
  let serialized: string | null

  try {
    serialized = window.localStorage.getItem(CART_STORAGE_KEY)
  } catch (error) {
    console.error('Unable to read the saved shopping bag.', error)
    return {
      items: [],
      notice: 'Your saved bag is unavailable in this browser session.',
    }
  }

  if (!serialized) return { items: [], notice: '' }

  let parsed: unknown

  try {
    parsed = JSON.parse(serialized)
  } catch (error) {
    console.error('Unable to parse the saved shopping bag.', error)
    return {
      items: [],
      notice: 'Your saved bag could not be read and has been reset.',
    }
  }

  if (!Array.isArray(parsed)) {
    console.error('The saved shopping bag has an invalid format.')
    return {
      items: [],
      notice: 'Your saved bag had an invalid format and has been reset.',
    }
  }

  const itemsById = new Map<string, CartItem>()
  let adjustedItems = false

  for (const candidate of parsed) {
    if (
      !isObject(candidate) ||
      typeof candidate.productSlug !== 'string' ||
      typeof candidate.color !== 'string' ||
      typeof candidate.size !== 'string' ||
      !isPositiveSafeInteger(candidate.quantity)
    ) {
      adjustedItems = true
      continue
    }

    const product = productDetails.find(
      (item) => item.slug === candidate.productSlug,
    )
    const variantId = `${candidate.color}|${candidate.size}`
    const stock = product?.stockByVariant[variantId]

    if (!product || !stock) {
      adjustedItems = true
      continue
    }

    const quantity = Math.min(candidate.quantity, stock)
    if (quantity !== candidate.quantity) adjustedItems = true

    const item: CartItem = {
      productSlug: product.slug,
      color: candidate.color,
      size: candidate.size,
      quantity,
    }
    const id = getLineId(item.productSlug, item.color, item.size)
    const previous = itemsById.get(id)

    if (previous) {
      const combinedQuantity = Math.min(previous.quantity + item.quantity, stock)
      if (combinedQuantity !== previous.quantity + item.quantity) {
        adjustedItems = true
      }
      itemsById.set(id, { ...item, quantity: combinedQuantity })
    } else {
      itemsById.set(id, item)
    }
  }

  if (adjustedItems) {
    console.warn('Unavailable or over-stock saved cart items were adjusted.')
  }

  return {
    items: Array.from(itemsById.values()),
    notice: adjustedItems
      ? 'Some saved items were updated because their variants or stock changed.'
      : '',
  }
}

export function CartCountProvider({ children }: PropsWithChildren) {
  const [storedCart] = useState(readStoredCart)
  const [items, setItems] = useState(storedCart.items)
  const [notice, setNotice] = useState(storedCart.notice)
  const [isCartOpen, setIsCartOpen] = useState(false)

  function persistItems(nextItems: CartItem[]) {
    setItems(nextItems)

    try {
      window.localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify(nextItems),
      )
      setNotice('')
    } catch (error) {
      console.error('Unable to persist the shopping bag.', error)
      setNotice('Your bag could not be saved in this browser session.')
    }
  }

  const cartLines = useMemo<CartLine[]>(
    () =>
      items.flatMap((item) => {
        const product = productDetails.find(
          (entry) => entry.slug === item.productSlug,
        )
        if (!product) return []

        return [
          {
            ...item,
            id: getLineId(item.productSlug, item.color, item.size),
            product,
            availableStock:
              product.stockByVariant[`${item.color}|${item.size}`] ?? 0,
          },
        ]
      }),
    [items],
  )

  const itemCount = useMemo(
    () => cartLines.reduce((count, item) => count + item.quantity, 0),
    [cartLines],
  )
  const estimatedSubtotal = useMemo(
    () =>
      cartLines.reduce(
        (subtotal, item) => subtotal + item.product.priceValue * item.quantity,
        0,
      ),
    [cartLines],
  )

  function addItem(
    productSlug: string,
    color: string,
    size: string,
    quantity = 1,
  ) {
    if (!Number.isSafeInteger(quantity) || quantity < 1) {
      throw new RangeError('Cart item quantity must be a positive integer.')
    }

    const product = productDetails.find((item) => item.slug === productSlug)
    const stock = product?.stockByVariant[`${color}|${size}`]

    if (!product || stock === undefined) {
      throw new Error('Choose a valid product color and size.')
    }
    if (stock < 1) {
      throw new RangeError('This product variant is out of stock.')
    }

    const id = getLineId(productSlug, color, size)
    const existing = items.find(
      (item) => getLineId(item.productSlug, item.color, item.size) === id,
    )
    const nextQuantity = (existing?.quantity ?? 0) + quantity

    if (nextQuantity > stock) {
      throw new RangeError(`Only ${stock} of this variant are available.`)
    }

    persistItems(
      existing
        ? items.map((item) =>
            getLineId(item.productSlug, item.color, item.size) === id
              ? { ...item, quantity: nextQuantity }
              : item,
          )
        : [...items, { productSlug, color, size, quantity }],
    )
  }

  function updateQuantity(lineId: string, quantity: number) {
    if (!Number.isSafeInteger(quantity) || quantity < 1) {
      throw new RangeError('Cart quantity must be a positive integer.')
    }

    const item = items.find(
      (entry) =>
        getLineId(entry.productSlug, entry.color, entry.size) === lineId,
    )
    if (!item) throw new Error('This item is no longer in your shopping bag.')

    const product = productDetails.find(
      (entry) => entry.slug === item.productSlug,
    )
    const stock = product?.stockByVariant[`${item.color}|${item.size}`] ?? 0

    if (quantity > stock) {
      throw new RangeError(`Only ${stock} of this variant are available.`)
    }

    persistItems(
      items.map((entry) =>
        getLineId(entry.productSlug, entry.color, entry.size) === lineId
          ? { ...entry, quantity }
          : entry,
      ),
    )
  }

  function removeItem(lineId: string) {
    persistItems(
      items.filter(
        (item) => getLineId(item.productSlug, item.color, item.size) !== lineId,
      ),
    )
  }

  function clearCart() {
    persistItems([])
  }

  return (
    <CartCountContext.Provider
      value={{
        cartLines,
        itemCount,
        estimatedSubtotal,
        isCartOpen,
        notice,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        clearNotice: () => setNotice(''),
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
      }}
    >
      {children}
    </CartCountContext.Provider>
  )
}
