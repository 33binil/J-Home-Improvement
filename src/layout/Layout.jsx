import { useEffect, useRef, useState } from 'react'
import logo from '../assets/logo.svg'
import { useCart } from '../shop/cart.js'
import { COMPANY, NAV, page } from '../site.js'
import { button, Title, wrap } from './parts.jsx'

function CartLink({ current }) {
  const count = useCart().reduce((sum, l) => sum + l.quantity, 0)
  return (
    <a href={page('cart/')} aria-current={current === 'cart' ? 'page' : undefined} aria-label={`Cart, ${count} ${count === 1 ? 'item' : 'items'}`} className="flex min-h-11 items-center gap-2.5 rounded-sm border border-white/30 px-4 font-semibold transition-colors hover:border-brand">
      Cart
      <span className={`grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-sm tabular-nums ${count ? 'bg-brand text-black' : 'bg-white/15'}`}>{count}</span>
    </a>
  )
}

function Header({ current }) {
  const overFilm = current === 'home'
  const [solid, setSolid] = useState(!overFilm)
  const [open, setOpen] = useState(false)
  const toggle = useRef(null)

  // Clear over the film, solid over everything after it.
  useEffect(() => {
    const film = document.getElementById('film')
    if (!film) return
    const observer = new IntersectionObserver(([entry]) => setSolid(!entry.isIntersecting), { rootMargin: '-80px 0px 0px 0px' })
    observer.observe(film)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!open) return
    const key = (e) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      toggle.current.focus()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [open])

  const stop = (e) => e.stopPropagation() // scrolling the menu must not move the film
  const link = (item) => ((current === item.id || (item.id === 'shop' && current === 'product')) ? 'text-white decoration-brand' : 'text-white/75 decoration-transparent hover:text-white')

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        solid || open ? 'border-b border-white/12 bg-ink' : 'border-b border-transparent bg-linear-to-b from-black/80 to-transparent'
      }`}
    >
      <div className={`${wrap} flex h-18 items-center justify-between gap-6`}>
        <a href={page()} aria-label={`${COMPANY.name}, home`} className="flex items-center gap-3">
          <img src={logo} alt="" width="42" height="48" className="h-12 w-auto" />
          <span className="text-sm leading-tight font-semibold max-sm:sr-only lg:max-xl:sr-only">{COMPANY.name}</span>
        </a>
        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          {NAV.map((item) => (
            <a key={item.id} href={item.href} aria-current={(current === item.id || (item.id === 'shop' && current === 'product')) ? 'page' : undefined} className={`py-2 text-[0.9375rem] underline decoration-2 underline-offset-8 transition-colors ${link(item)}`}>
              {item.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <CartLink current={current} />
        <button ref={toggle} type="button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)} className="-mr-3 min-h-12 cursor-pointer px-3 font-semibold lg:hidden">
          {open ? 'Close' : 'Menu'}
        </button>
        </div>
      </div>
      {open && (
        <nav id="menu" aria-label="Main" onTouchMove={stop} onWheel={stop} className="max-h-[calc(100svh-4.5rem)] overflow-y-auto border-t border-white/12 bg-ink lg:hidden">
          <div className={`${wrap} flex flex-col py-4`}>
            {NAV.map((item) => (
              <a key={item.id} href={item.href} aria-current={(current === item.id || (item.id === 'shop' && current === 'product')) ? 'page' : undefined} className={`border-b border-white/12 py-4 text-2xl font-light ${(current === item.id || (item.id === 'shop' && current === 'product')) ? 'text-brand' : ''}`}>
                {item.label}
              </a>
            ))}
            <a href={COMPANY.phoneLink} className={`${button} mt-6 mb-2`}>
              Call {COMPANY.phone}
            </a>
          </div>
        </nav>
      )}
    </header>
  )
}

function Footer({ current }) {
  const quiet = ['home', 'contact', 'cart', 'order'].includes(current)
  return (
    <footer className="border-t border-white/12 bg-ink">
      {!quiet && (
        <div className={`${wrap} grid gap-10 py-20 sm:py-28 lg:grid-cols-[1.2fr_1fr] lg:items-end`}>
          <Title light="Tell us about" bold="your project" />
          <div className="flex flex-col items-start gap-5 text-lg">
            <p className="max-w-[46ch] text-white/75">Call, write, or send the details of the room and we will take it from there.</p>
            <a href={page('contact/')} className={button}>
              Request a quote
            </a>
          </div>
        </div>
      )}
      <div className={`${wrap} flex flex-col gap-8 border-white/12 py-10 text-[0.9375rem] text-white/75 md:flex-row md:items-start md:justify-between ${quiet ? '' : 'border-t'}`}>
        <div className="flex flex-col gap-2">
          <p className="font-semibold text-white">{COMPANY.name}</p>
          <p>Residential and commercial</p>
        </div>
        <div className="flex flex-col gap-2">
          <a href={COMPANY.phoneLink} className="py-1 tabular-nums hover:text-white">
            {COMPANY.phone}
          </a>
          <a href={`mailto:${COMPANY.email}`} className="py-1 hover:text-white">
            {COMPANY.email}
          </a>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-10 gap-y-2">
          {NAV.map((item) => (
            <a key={item.id} href={item.href} className="py-1 hover:text-white">
              {item.label}
            </a>
          ))}
        </nav>
      </div>
      <p className={`${wrap} pb-10 text-sm text-white/60`}>
        © {new Date().getFullYear()} {COMPANY.name}
      </p>
    </footer>
  )
}

// Top of every page except Home
export function PageHead({ light, bold, children, picture, compact = false }) {
  return (
    <div className="relative isolate overflow-hidden border-b border-white/12 pt-18">
      {picture && (
        <>
          <img src={picture} alt="" className="absolute inset-0 -z-10 size-full object-cover object-right" />
          <div className="absolute inset-0 -z-10 bg-linear-to-r from-ink via-ink/75 to-ink/20 max-sm:bg-ink/75" />
        </>
      )}
      <div className={`${wrap} ${compact ? 'py-14 sm:py-20' : 'py-20 sm:py-32'}`}>
        <Title as="h1" size="lg" light={light} bold={bold} />
        {children && <p className="mt-8 max-w-[50ch] text-lg leading-relaxed text-white/80 sm:text-xl">{children}</p>}
      </div>
    </div>
  )
}

export default function Layout({ current, children }) {
  return (
    <>
      <a href="#content" className="sr-only z-50 bg-brand px-4 py-3 font-semibold text-black focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      <Header current={current} />
      <main id={current === 'home' ? undefined : 'content'}>{children}</main>
      <Footer current={current} />
    </>
  )
}

