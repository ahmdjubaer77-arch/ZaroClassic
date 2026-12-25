import { useParams } from 'react-router-dom'
import { RoutePlaceholderPage } from './RoutePlaceholderPage'

const categoryNames: Record<string, string> = {
  accessories: 'Accessories',
  jackets: 'Jackets',
  'jeans-trousers': 'Jeans & Trousers',
  'polo-shirts': 'Polo Shirts',
  shirts: 'Shirts',
  't-shirts': 'T-Shirts',
}

function formatSlug(slug: string | undefined) {
  return (
    slug
      ?.split('-')
      .filter(Boolean)
      .map((word) => word[0].toUpperCase() + word.slice(1))
      .join(' ') || 'Category'
  )
}

export function CategoryPage() {
  const { slug } = useParams()
  const categoryName = categoryNames[slug ?? ''] ?? formatSlug(slug)

  return (
    <RoutePlaceholderPage
      description={`Explore the ${categoryName.toLowerCase()} collection. Product listings will be added here.`}
      eyebrow="Shop / Category"
      title={categoryName}
    />
  )
}
