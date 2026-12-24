import { useEffect } from 'react'
import { button, Title, wrap } from '../layout/parts.jsx'
import { clearCart } from '../shop/cart.js'
import { COMPANY, page } from '../site.js'

// Stripe sends the buyer here after paying.
const fromStripe = new URLSearchParams(window.location.search).has('session_id')

export default function Order() {
  useEffect(() => {
    if (fromStripe) clearCart()
  }, [])
  return (
    <div className={`${wrap} min-h-[70svh] pt-40 pb-24`}>
      <Title as="h1" size="lg" light={fromStripe ? 'Thank you,' : 'No order'} bold={fromStripe ? 'your order is in' : 'to show here'} />
      <p className="mt-8 max-w-[52ch] text-lg leading-relaxed text-white/80">
        {fromStripe ? `We will contact you to arrange the on-site measuring. Questions before then? Call ${COMPANY.phone} or write to ${COMPANY.email}.` : 'This page opens after you pay for an order.'}
      </p>
      <a href={page('shop/')} className={`${button} mt-10`}>
        Back to the shop
      </a>
    </div>
  )
}
