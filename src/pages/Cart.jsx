import { useEffect, useState } from 'react'
import { button, textLink, Title, wrap } from '../layout/parts.jsx'
import { checkout, connected, money, OPTIONS, usePrices } from '../shop/api.js'
import { setQuantity, useCart } from '../shop/cart.js'
import Picture from '../shop/Picture.jsx'
import { SampleNote } from '../shop/ProductGrid.jsx'
import Quantity from '../shop/Quantity.jsx'
import { COMPANY, page, productLink, productName } from '../site.js'

export default function Cart() {
  const lines = useCart()
  const { state, prices } = usePrices()
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')

  // Coming back from Stripe with the browser's back button can restore this page as it was left.
  useEffect(() => {
    const back = (e) => e.persisted && setBusy(false)
    window.addEventListener('pageshow', back)
    return () => window.removeEventListener('pageshow', back)
  }, [])

  const missing = state === 'ready' && lines.some((l) => !prices[l.id]?.cents)
  const total = lines.reduce((sum, l) => sum + (prices[l.id]?.cents ?? 0) * l.quantity, 0)

  async function pay() {
    if (!connected) return setProblem('Payment is not connected yet, so this preview stops here.')
    setBusy(true)
    setProblem('')
    try {
      window.location.assign(await checkout(lines))
    } catch (e) {
      setBusy(false)
      setProblem(e.message === 'unavailable' ? 'Something in your cart is no longer for sale. Reload the page to see which.' : `The payment page could not be opened. Try again, or call ${COMPANY.phone}.`)
    }
  }

  return (
    <div className={`${wrap} min-h-[70svh] pt-32 pb-24`}>
      <SampleNote />
      <Title as="h1" light="Your" bold="cart" />
      {!lines.length ? (
        <div className="mt-10">
          <p className="mb-7 text-lg text-white/75">There is nothing in it yet.</p>
          <a href={page('shop/')} className={button}>
            Shop cabinetry
          </a>
        </div>
      ) : (
        <div className="mt-12 grid gap-12 lg:grid-cols-[1.7fr_1fr] lg:gap-16">
          <ul className="border-t border-white/15">
            {lines.map((l) => {
              const { name, product } = OPTIONS[l.id]
              const cents = prices[l.id]?.cents
              return (
                <li key={l.id} className="grid grid-cols-[6rem_1fr] gap-x-5 gap-y-4 border-b border-white/15 py-6 sm:grid-cols-[9rem_1fr_auto]">
                  <a href={productLink(product.id)} tabIndex={-1} aria-hidden="true" className="aspect-4/3 self-start overflow-hidden rounded-sm bg-panel">
                    <Picture product={product} sizes="9rem" />
                  </a>
                  <div>
                    <h2 className="text-lg font-semibold">
                      <a href={productLink(product.id)} className="hover:text-brand">
                        {name}
                      </a>
                    </h2>
                    <p className="text-white/70">{productName(product)}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                      <Quantity value={l.quantity} onChange={(q) => setQuantity(l.id, q)} label={name} />
                      <button type="button" onClick={() => setQuantity(l.id, 0)} aria-label={`Remove ${name}`} className="min-h-12 cursor-pointer text-white/75 underline underline-offset-4 hover:text-white">
                        Remove
                      </button>
                    </div>
                  </div>
                  <p className="text-lg font-semibold tabular-nums max-sm:col-start-2">{cents ? money(cents * l.quantity) : state === 'ready' ? 'No longer for sale' : ''}</p>
                </li>
              )
            })}
          </ul>
          <section aria-label="Total" className="self-start rounded-sm bg-panel p-6 sm:p-8 lg:sticky lg:top-26">
            <p className="flex items-baseline justify-between gap-4">
              <span className="text-lg">Total</span>
              <span className="text-3xl font-bold tabular-nums">{state === 'ready' ? money(total) : ''}</span>
            </p>
            <button type="button" onClick={pay} disabled={busy || state !== 'ready' || missing} className={`${button} mt-6 min-h-14 w-full cursor-pointer text-lg disabled:cursor-default disabled:bg-white/20 disabled:text-white/60`}>
              {busy ? 'Opening payment…' : 'Pay by card'}
            </button>
            <p role="status" className={problem || missing || state === 'failed' ? 'mt-4 font-semibold' : ''}>
              {problem || (missing && 'Remove the item that is no longer for sale to continue.') || (state === 'failed' && 'The prices could not be loaded. Reload the page.')}
            </p>
            <p className="mt-4 text-white/70">You pay on a secure Stripe page. We never see your card number.</p>
            <a href={page('shop/')} className={`${textLink} mt-6 inline-block`}>
              Keep shopping
            </a>
          </section>
        </div>
      )}
    </div>
  )
}
