import { notFound } from 'next/navigation'
import { categories, categoryFromSlug, toSlug } from '../../catalogue'
import Store from '../../store'

export const dynamicParams = false

export function generateStaticParams() {
  return categories.map(category => ({ slug: toSlug(category) }))
}

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const category = categoryFromSlug(slug)
  if (!category) notFound()
  return <Store key={category} collection={category} />
}