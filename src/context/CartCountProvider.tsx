import { useMemo, useState, type PropsWithChildren } from 'react'
import { useStoreCatalog } from './useStoreCatalog'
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

    const item: CartItem = {
      productSlug: candidate.productSlug,
      color: candidate.color,
      size: candidate.size,
      quantity: candidate.quantity,
    }
    const id = getLineId(item.productSlug, item.color, item.size)
    const previous = itemsById.get(id)

    if (previous) {
      itemsById.set(id, { ...item, quantity: previous.quantity + item.quantity })
    } else {
      itemsById.set(id, item)
    }
  }

  if (adjustedItems) {
    console.warn('Invalid saved cart items were ignored.')
  }

  return {
    items: Array.from(itemsById.values()),
    notice: adjustedItems
      ? 'Some invalid saved items were removed.'
      : '',
  }
}

export function CartCountProvider({ children }: PropsWithChildren) {
  const {
    products,
    isLoading: isCatalogLoading,
    error: catalogError,
  } = useStoreCatalog()
  const [storedCart] = useState(readStoredCart)
  const [storedItems, setStoredItems] = useState(storedCart.items)
  const [notice, setNotice] = useState(storedCart.notice)
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [adjustmentDismissed, setAdjustmentDismissed] = useState(false)
  const cartState = useMemo(() => {
    if (isCatalogLoading || catalogError) {
      return { items: storedItems, adjusted: false }
    }

    let adjusted = false
    const items = storedItems.flatMap((item) => {
      const product = products.find(
        (candidate) => candidate.slug === item.productSlug,
      )
      const stock = product?.stockByVariant[`${item.color}|${item.size}`] ?? 0
      if (stock < 1) {
        adjusted = true
        return []
      }
      const quantity = Math.min(item.quantity, stock)
      if (quantity !== item.quantity) adjusted = true
      return [{ ...item, quantity }]
    })
    return { items, adjusted }
  }, [catalogError, isCatalogLoading, products, storedItems])
  const items = cartState.items
  const visibleNotice =
    notice ||
    (!adjustmentDismissed && cartState.adjusted
      ? 'Some saved items are unavailable or have changed stock.'
      : '')

  function persistItems(nextItems: CartItem[]) {
    setStoredItems(nextItems)
    setAdjustmentDismissed(false)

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
        const product = products.find(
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
    [items, products],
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

    if (isCatalogLoading) throw new Error('Products are still loading.')
    if (catalogError) throw new Error('Products could not be loaded. Please try again.')
    const product = products.find((item) => item.slug === productSlug)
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

    const product = products.find(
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
        notice: visibleNotice,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        clearNotice: () => {
          setNotice('')
          setAdjustmentDismissed(true)
        },
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
      }}
    >
      {children}
    </CartCountContext.Provider>
  )
}
