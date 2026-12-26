'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { gifts, type Line } from './catalogue'

const storageKey = 'samreza:shopping:v1'

function restoreLine(value: unknown): Line | undefined {
  if (!value || typeof value !== 'object') return
  const { id, quantity, option, note } = value as Record<string, unknown>
  const gift = gifts.find(item => item.id === id)
  if (!gift || typeof quantity !== 'number' || !Number.isSafeInteger(quantity) || quantity < 1) return
  if (typeof note !== 'string' || note.length > 180 || typeof option !== 'string') return
  if (gift.options && !gift.options.includes(option)) return
  if (gift.personal && (!option.trim() || option.length > 12)) return
  if (!gift.options && !gift.personal && option !== '') return
  return { gift, quantity, option, note }
}

function useShoppingState() {
  const [bag, setBag] = useState<Line[]>([])
  const [saved, setSaved] = useState<string[]>([])
  const [restored, setRestored] = useState(false)

  useEffect(() => {
    try {
      const data = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null')
      if (Array.isArray(data?.bag)) {
        setBag(data.bag.map(restoreLine).filter(Boolean))
      }
      if (Array.isArray(data?.saved)) {
        setSaved(gifts.filter(gift => data.saved.includes(gift.id)).map(gift => gift.id))
      }
    } catch {
      // Blocked storage or invalid JSON should still allow shopping in memory.
    }
    setRestored(true)
  }, [])

  useEffect(() => {
    // Wait for hydration so the initial empty state cannot overwrite the saved bag.
    if (!restored) return
    try {
      if (!bag.length && !saved.length) {
        sessionStorage.removeItem(storageKey)
        return
      }
      const lines = bag.map(({ gift, quantity, option, note }) => ({ id: gift.id, quantity, option, note }))
      sessionStorage.setItem(storageKey, JSON.stringify({ bag: lines, saved }))
    } catch {
      // The current page can still use the in-memory session.
    }
  }, [bag, saved, restored])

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
