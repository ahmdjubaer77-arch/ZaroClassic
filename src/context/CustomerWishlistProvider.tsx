import { useEffect, useRef, useState, type PropsWithChildren } from 'react'
import {
  addCustomerWishlistItem,
  CustomerApiError,
  getCustomerWishlist,
  removeCustomerWishlistItem,
} from '../lib/customerApi'
import { CustomerWishlistContext } from './CustomerWishlistContext'

function hasCustomerSessionCookie() {
  return document.cookie
    .split('; ')
    .some((cookie) => cookie.startsWith('zc_customer_csrf='))
}

export function CustomerWishlistProvider({ children }: PropsWithChildren) {
  const [slugs, setSlugs] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(hasCustomerSessionCookie)
  const [pendingSlugs, setPendingSlugs] = useState<string[]>([])
  const slugsRef = useRef<string[]>([])
  const pendingRef = useRef(new Set<string>())

  function updateSlugs(nextSlugs: string[]) {
    slugsRef.current = nextSlugs
    setSlugs(nextSlugs)
  }

  async function refreshWishlist() {
    const products = await getCustomerWishlist()
    updateSlugs(products.map((product) => product.slug))
  }

  useEffect(() => {
    let active = true

    if (!hasCustomerSessionCookie()) {
      return () => {
        active = false
      }
    }

    getCustomerWishlist()
      .then((products) => {
        if (active) updateSlugs(products.map((product) => product.slug))
      })
      .catch((error: unknown) => {
        if (!active) return
        updateSlugs([])
        if (!(error instanceof CustomerApiError && error.status === 401)) {
          console.error('Could not load the customer wishlist.', error)
        }
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function toggleWishlist(slug: string) {
    if (pendingRef.current.has(slug)) return
    pendingRef.current.add(slug)
    setPendingSlugs(Array.from(pendingRef.current))
    const shouldRemove = slugsRef.current.includes(slug)

    try {
      const result = shouldRemove
        ? await removeCustomerWishlistItem(slug)
        : await addCustomerWishlistItem(slug)
      updateSlugs(result.slugs)
    } finally {
      pendingRef.current.delete(slug)
      setPendingSlugs(Array.from(pendingRef.current))
    }
  }

  return (
    <CustomerWishlistContext.Provider
      value={{ slugs, isLoading, pendingSlugs, toggleWishlist, refreshWishlist }}
    >
      {children}
    </CustomerWishlistContext.Provider>
  )
}
