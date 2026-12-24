// Stripe calls this when a payment goes through. It marks the order as paid and stores who bought it.

const env = (name: string) => {
  const value = Deno.env.get(name)
  if (!value) throw new Error(`Missing secret ${name}`)
  return value
}

// Stripe signs every call. Anything without a valid, recent signature is refused.
async function signed(body: string, header: string | null) {
  const parts = (header ?? '').split(',').map((p) => p.split('=') as [string, string])
  const time = parts.find(([k]) => k === 't')?.[1]
  if (!time || !(Math.abs(Date.now() / 1000 - Number(time)) < 300)) return false
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(env('STRIPE_WEBHOOK_SECRET')), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify'])
  for (const [k, value] of parts) {
    if (k !== 'v1' || !/^[0-9a-f]{64}$/.test(value)) continue
    const bytes = Uint8Array.from(value.match(/../g)!, (h) => parseInt(h, 16))
    if (await crypto.subtle.verify('HMAC', key, bytes, new TextEncoder().encode(`${time}.${body}`))) return true
  }
  return false
}

Deno.serve(async (req: Request) => {
  try {
    const body = await req.text()
    if (!(await signed(body, req.headers.get('stripe-signature')))) return new Response('Bad signature', { status: 400 })
    const event = JSON.parse(body)
    const done = ['checkout.session.completed', 'checkout.session.async_payment_succeeded'].includes(event.type)
    const session = event.data?.object
    if (!done || session.payment_status !== 'paid' || !/^[0-9a-f-]{36}$/.test(session.client_reference_id ?? '')) return new Response('Ignored')

    const customer = session.customer_details ?? {}
    const delivery = session.collected_information?.shipping_details ?? session.shipping_details
    const key = env('SUPABASE_SERVICE_ROLE_KEY')
    // Only a pending order changes, so a repeated call from Stripe does nothing.
    const res = await fetch(`${env('SUPABASE_URL')}/rest/v1/orders?id=eq.${session.client_reference_id}&status=eq.pending`, {
      method: 'PATCH',
      headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: 'paid',
        paid_at: new Date().toISOString(),
        paid_cents: session.amount_total,
        stripe_session_id: session.id,
        customer_name: delivery?.name ?? customer.name,
        customer_email: customer.email,
        customer_phone: customer.phone,
        address: delivery?.address ?? customer.address,
      }),
    })
    if (!res.ok) throw new Error(`Database ${res.status}: ${await res.text()}`)
    return new Response('OK')
  } catch (error) {
    console.error(error)
    return new Response('Error', { status: 500 }) // Stripe tries again later
  }
})
