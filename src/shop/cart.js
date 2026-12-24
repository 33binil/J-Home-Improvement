import { useSyncExternalStore } from 'react'
import { OPTIONS } from './api.js'

// The cart lives in the visitor's browser: [{ id, quantity }]. Prices are never stored in it.
const KEY = 'j-home-cart'
export const MOST = 99

function read() {
  try {
    const lines = JSON.parse(localStorage.getItem(KEY))
    return Array.isArray(lines) ? lines.filter((l) => OPTIONS[l?.id] && Number.isInteger(l.quantity) && l.quantity > 0 && l.quantity <= MOST) : []
  } catch {
    return []
  }
}

let cart = read()
const listeners = new Set()
function save(next) {
  cart = next
  try {
    localStorage.setItem(KEY, JSON.stringify(cart))
  } catch {
    /* storage blocked: the cart lasts for this page */
  }
  listeners.forEach((fn) => fn())
}
window.addEventListener('storage', (e) => {
  if (e.key !== KEY) return
  cart = read()
  listeners.forEach((fn) => fn())
})

export function addToCart(id, quantity) {
  const line = cart.find((l) => l.id === id)
  if (line) setQuantity(id, line.quantity + quantity)
  else save([...cart, { id, quantity: Math.min(MOST, quantity) }])
}
export const setQuantity = (id, quantity) =>
  save(quantity < 1 ? cart.filter((l) => l.id !== id) : cart.map((l) => (l.id === id ? { ...l, quantity: Math.min(MOST, quantity) } : l)))
export const clearCart = () => save([])

const subscribe = (fn) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
export const useCart = () => useSyncExternalStore(subscribe, () => cart)
