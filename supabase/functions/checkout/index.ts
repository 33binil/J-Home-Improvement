// Turns a cart into a Stripe payment page. The browser sends only product ids and quantities:
// prices always come from the database.

const env = (name: string) => {
  const value = Deno.env.get(name)
  if (!value) throw new Error(`Missing secret ${name}`)
  return value
}
const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
  'Content-Type': 'application/json',
}
const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers })

async function database(path: string, init: RequestInit = {}) {
  const key = env('SUPABASE_SERVICE_ROLE_KEY')
  const res = await fetch(`${env('SUPABASE_URL')}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Prefer: 'return=representation' },
  })
  if (!res.ok) throw new Error(`Database ${res.status}: ${await res.text()}`)
  return res.json()
}

type Line = { id: string; quantity: number }

function readCart(body: unknown): Line[] | null {
  const items = (body as { items?: unknown })?.items
  if (!Array.isArray(items) || !items.length || items.length > 50) return null
  const lines = new Map<string, number>()
  for (const item of items) {
    if (typeof item?.id !== 'string' || !/^[a-z0-9-]{1,80}$/.test(item.id)) return null
    if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) return null
    lines.set(item.id, Math.min(99, (lines.get(item.id) ?? 0) + item.quantity))
  }
  return [...lines].map(([id, quantity]) => ({ id, quantity }))
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers })
  if (req.method !== 'POST') return reply(405, { error: 'method' })
  try {
    const cart = readCart(await req.json().catch(() => null))
    if (!cart) return reply(400, { error: 'cart' })

    const products = await database(`products?active=is.true&price_cents=not.is.null&id=in.(${cart.map((l) => l.id).join(',')})`)
    const byId = new Map(products.map((p: { id: string }) => [p.id, p]))
    if (cart.some((l) => !byId.has(l.id))) return reply(409, { error: 'unavailable' })

    const currency = (Deno.env.get('CURRENCY') ?? 'cad').toLowerCase()
    const items = cart.map((l) => {
      const p = byId.get(l.id) as { id: string; category: string; name: string; price_cents: number }
      return { id: p.id, category: p.category, name: p.name, price_cents: p.price_cents, quantity: l.quantity }
    })
    const total = items.reduce((sum, i) => sum + i.price_cents * i.quantity, 0)
    const [order] = await database('orders', { method: 'POST', body: JSON.stringify({ items, total_cents: total, currency }) })

    const site = env('SITE_URL').replace(/\/$/, '')
    const form = new URLSearchParams({
      mode: 'payment',
      client_reference_id: order.id,
      success_url: `${site}/order/?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${site}/cart/`,
      'phone_number_collection[enabled]': 'true',
      'shipping_address_collection[allowed_countries][0]': 'CA',
    })
    // Turn on after setting up Stripe Tax in the Stripe dashboard.
    if (Deno.env.get('AUTOMATIC_TAX') === 'true') form.set('automatic_tax[enabled]', 'true')
    items.forEach((item, i) => {
      form.set(`line_items[${i}][quantity]`, String(item.quantity))
      form.set(`line_items[${i}][price_data][currency]`, currency)
      form.set(`line_items[${i}][price_data][unit_amount]`, String(item.price_cents))
      form.set(`line_items[${i}][price_data][product_data][name]`, item.name)
    })
    const res = await fetch(`${Deno.env.get('STRIPE_API') ?? 'https://api.stripe.com'}/v1/checkout/sessions`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env('STRIPE_SECRET_KEY')}`, 'Content-Type': 'application/x-www-form-urlencoded', 'Idempotency-Key': order.id },
      body: form,
    })
    const session = await res.json()
    if (!res.ok) throw new Error(`Stripe ${res.status}: ${session?.error?.message}`)
    await database(`orders?id=eq.${order.id}`, { method: 'PATCH', body: JSON.stringify({ stripe_session_id: session.id }) })
    return reply(200, { url: session.url })
  } catch (error) {
    console.error(error)
    return reply(500, { error: 'server' })
  }
})
