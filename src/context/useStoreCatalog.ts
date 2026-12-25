import { useContext } from 'react'
import { StoreCatalogContext } from './StoreCatalogContext'

export function useStoreCatalog() {
  const context = useContext(StoreCatalogContext)
  if (!context) {
    throw new Error('useStoreCatalog must be used inside StoreCatalogProvider.')
  }
  return context
}
