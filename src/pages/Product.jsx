import { useState } from 'react'
import { button, textLink, Title, wrap } from '../layout/parts.jsx'
import { money, usePrices } from '../shop/api.js'
import { addToCart, useCart } from '../shop/cart.js'
import Picture from '../shop/Picture.jsx'
import ProductGrid, { SampleNote } from '../shop/ProductGrid.jsx'
import Quantity from '../shop/Quantity.jsx'
import { CATALOG, page, productName } from '../site.js'

export default function Product({ item }) {
  const product = CATALOG.find((p) => p.id === item)
  const { state, prices } = usePrices()
  const inCart = useCart()
  const [option, setOption] = useState(product.options[0].id)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState('')

  const chosen = product.options.find((o) => o.id === option)
  const price = prices[option]
  const at = CATALOG.indexOf(product)
  const others = [1, 2, 3].map((n) => CATALOG[(at + n) % CATALOG.length])

  function add() {
    addToCart(option, quantity)
    setAdded(`${quantity} × ${chosen.name} added to your cart.`)
    setQuantity(1)
  }

  return (
    <>
      <div className={`${wrap} pt-26 pb-20 sm:pb-28`}>
        <SampleNote />
        <a href={page('shop/')} className="inline-block py-2 text-white/75 hover:text-white">
          ← All cabinetry
        </a>
        <div className="mt-4 grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-14">
          <div className="aspect-4/3 self-start overflow-hidden rounded-sm bg-panel lg:sticky lg:top-26">
            <Picture product={product} sizes="(min-width: 1024px) 55vw, 100vw" eager />
          </div>
          <div>
            <Title as="h1" light={product.light} bold={product.bold} />
            <p className="mt-5 text-lg text-white/75">{product.text}</p>

            <fieldset className="mt-9">
              <legend className="mb-3 font-semibold">Choose a type</legend>
              <div className="flex flex-col gap-2.5">
                {product.options.map((o) => (
                  <label key={o.id} className="flex min-h-16 cursor-pointer items-center gap-4 rounded-sm border border-white/25 px-4 py-3 transition-colors hover:border-white/60 has-checked:border-brand has-checked:bg-brand/12 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand">
                    <input type="radio" name="option" value={o.id} checked={option === o.id} onChange={() => { setOption(o.id); setAdded('') }} className="size-5 shrink-0 accent-brand" />
                    <span className="grow">
                      <span className="block text-lg">{o.name}</span>
                      {prices[o.id]?.details && <span className="block text-sm text-white/70">{prices[o.id].details}</span>}
                    </span>
                    <span className="text-right font-semibold tabular-nums">{prices[o.id]?.cents ? money(prices[o.id].cents) : state === 'loading' ? '' : 'Ask'}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            {price?.cents ? (
              <>
                <div className="mt-7 flex items-center justify-between gap-6">
                  <Quantity value={quantity} onChange={setQuantity} label={chosen.name} />
                  <p className="text-3xl font-bold tabular-nums">{money(price.cents * quantity)}</p>
                </div>
                <button type="button" onClick={add} className={`${button} mt-6 min-h-14 w-full cursor-pointer text-lg`}>
                  Add to cart
                </button>
                <p role="status" className="mt-4 flex min-h-7 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  {added && (
                    <>
                      <span>{added}</span>
                      <a href={page('cart/')} className={textLink}>
                        Go to cart
                      </a>
                    </>
                  )}
                  {!added && inCart.some((l) => l.id === option) && <span className="text-white/70">Already in your cart.</span>}
                </p>
              </>
            ) : (
              state !== 'loading' && (
                <div className="mt-7">
                  <p className="mb-5 text-white/75">{state === 'failed' ? 'The prices could not be loaded. Reload the page, or ask us directly.' : 'This one has no online price yet. Tell us what you need and we will price it for you.'}</p>
                  <a href={`${page('contact/')}?about=${encodeURIComponent(chosen.name)}`} className={`${button} min-h-14 w-full text-lg`}>
                    Ask for a price
                  </a>
                </div>
              )
            )}

            <ul className="mt-8 flex flex-col gap-3 border-t border-white/15 pt-6 text-white/75">
              <li>Secure card payment through Stripe.</li>
              <li>After you order, we contact you to measure on site, then make and install it.</li>
            </ul>
          </div>
        </div>
        <p className="mt-10 text-sm text-white/60">{product.picture ? 'The picture is a design rendering.' : 'The drawing is an example.'}</p>
      </div>
      <section aria-label={`More than ${productName(product)}`} className="border-t border-white/12 bg-panel">
        <div className={`${wrap} py-20 sm:py-28`}>
          <Title light="For the rest of" bold="the clinic" className="mb-12" />
          <ProductGrid products={others} />
        </div>
      </section>
    </>
  )
}
