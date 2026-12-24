import { useEffect, useState } from 'react'
import { CATALOG } from '../site.js'

const URL_ = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, '')
const KEY = import.meta.env.VITE_SUPABASE_KEY
export const connected = Boolean(URL_ && KEY)

// Made-up prices for looking at the shop before Supabase is connected. Never in a live build.
export const sample = !connected && import.meta.env.DEV && import.meta.env.VITE_SAMPLE_PRICES === 'true'

function call(path, options = {}) {
  return fetch(`${URL_}${path}`, { ...options, headers: { apikey: KEY, 'Content-Type': 'application/json', ...options.headers } })
}

export const OPTIONS = Object.fromEntries(CATALOG.flatMap((product) => product.options.map((o) => [o.id, { ...o, product }])))

let request = null
async function loadPrices() {
  if (sample) return Object.fromEntries(Object.keys(OPTIONS).map((id, i) => [id, { cents: 90000 + ((i * 7) % 12) * 15000 }]))
  if (!connected) return {}
  const res = await call('/rest/v1/products?select=id,price_cents,details')
  if (!res.ok) throw new Error(`Prices: ${res.status}`)
  return Object.fromEntries((await res.json()).map((p) => [p.id, { cents: p.price_cents, details: p.details }]))
}

// { state: 'loading' | 'ready' | 'failed', prices: { optionId: { cents, details } } }
export function usePrices() {
  const [result, setResult] = useState({ state: 'loading', prices: {} })
  useEffect(() => {
    let on = true
    request ??= loadPrices()
    request.then(
      (prices) => on && setResult({ state: 'ready', prices }),
      () => on && setResult({ state: 'failed', prices: {} }),
    )
    return () => {
      on = false
    }
  }, [])
  return result
}

export const money = (cents) => new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' }).format(cents / 100)

export function fromPrice(product, prices) {
  const all = product.options.map((o) => prices[o.id]?.cents).filter(Boolean)
  return all.length ? Math.min(...all) : null
}

// Returns the address of the Stripe payment page.
export async function checkout(lines) {
  const res = await call('/functions/v1/checkout', { method: 'POST', body: JSON.stringify({ items: lines.map(({ id, quantity }) => ({ id, quantity })) }) })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || !data.url) throw new Error(data.error ?? 'server')
  return data.url
}

export async function sendQuote({ name, email, phone, type, message }) {
  const res = await call('/rest/v1/quote_requests', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ name, email, phone, type, message }) })
  if (!res.ok) throw new Error(`Quote: ${res.status}`)
}
