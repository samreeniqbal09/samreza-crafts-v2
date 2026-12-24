import { notFound } from 'next/navigation'
import { gifts } from '../../catalogue'
import Store from '../../store'

export function generateStaticParams() {
  return gifts.map(({ id }) => ({ id }))
}

export default async function GiftPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const gift = gifts.find(item => item.id === id)
  if (!gift) notFound()
  return <Store selected={gift} />
}
