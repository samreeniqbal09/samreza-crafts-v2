import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { gifts } from '../../catalogue'
import Store from '../../store'

export function generateStaticParams() {
  return gifts.map(({ id }) => ({ id }))
}

type Props = { params: Promise<{ id: string }> }

async function getGift({ params }: Props) {
  const { id } = await params
  const gift = gifts.find(item => item.id === id)
  if (!gift) notFound()
  return gift
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const gift = await getGift(props)
  return {
    title: `${gift.name} · Samreza Art & Crafts`,
    description: gift.note,
    robots: { index: false }
  }
}

export default async function GiftPage(props: Props) {
  const gift = await getGift(props)
  return <Store selected={gift} />
}
