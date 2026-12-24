import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import './globals.css'
import { ShoppingSession } from './session'

export const metadata: Metadata = {
  title: 'Samreza Art & Crafts · Handmade gifts',
  description: 'Explore handmade gifts, cards, bouquets and personalized bracelets.'
}

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body><ShoppingSession>{children}</ShoppingSession></body></html>
}
