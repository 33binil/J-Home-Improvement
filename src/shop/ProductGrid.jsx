import { CATALOG, productLink } from '../site.js'
import { fromPrice, money, sample, usePrices } from './api.js'
import Picture from './Picture.jsx'

export function SampleNote() {
  if (!sample) return null
  return <p className="mb-8 rounded-sm bg-white px-4 py-3 font-semibold text-black">Preview: these prices are made up. Real ones come from Supabase.</p>
}

export default function ProductGrid({ products = CATALOG, heading: Heading = 'h3' }) {
  const { state, prices } = usePrices()
  return (
    <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((p) => {
        const from = fromPrice(p, prices)
        return (
          <li key={p.id}>
            <a href={productLink(p.id)} className="group block">
              <div className="aspect-4/3 overflow-hidden rounded-sm bg-panel">
                <Picture product={p} sizes="(min-width: 1024px) 28rem, (min-width: 640px) 50vw, 100vw" className="transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none" />
              </div>
              <Heading className="mt-5 text-xl font-light sm:text-2xl">
                {p.light} <span className="font-bold">{p.bold}</span>
              </Heading>
              <p className="mt-1 text-white/70">{p.text}</p>
              <p className="mt-3 flex items-baseline justify-between gap-4">
                <span className="text-lg font-semibold tabular-nums">{from ? `From ${money(from)}` : state === 'loading' ? '\u00a0' : 'Ask for a price'}</span>
                <span className="font-semibold text-brand underline decoration-transparent decoration-2 underline-offset-[6px] transition-colors group-hover:decoration-brand">{from ? 'Choose and buy' : 'See options'}</span>
              </p>
            </a>
          </li>
        )
      })}
    </ul>
  )
}
