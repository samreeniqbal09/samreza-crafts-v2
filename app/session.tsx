'use client'

import { createContext, useContext, useState, type ReactNode } from 'react'
import type { Line } from './catalogue'

function useShoppingState() {
  const [bag, setBag] = useState<Line[]>([])
  const [saved, setSaved] = useState<string[]>([])
  return { bag, setBag, saved, setSaved }
}

const ShoppingContext = createContext<ReturnType<typeof useShoppingState> | null>(null)

export function ShoppingSession({ children }: { children: ReactNode }) {
  const state = useShoppingState()
  return <ShoppingContext.Provider value={state}>{children}</ShoppingContext.Provider>
}

export function useShopping() {
  const state = useContext(ShoppingContext)
  if (!state) throw new Error('Shopping session unavailable')
  return state
}
