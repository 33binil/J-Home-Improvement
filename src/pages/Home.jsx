import Hero from '../hero/Hero.jsx'
import { button, textLink, Title, wrap } from '../layout/parts.jsx'
import HowBuyingWorks from '../shop/HowBuyingWorks.jsx'
import ProductGrid, { SampleNote } from '../shop/ProductGrid.jsx'
import { COMPANY, image, page, RENOVATIONS } from '../site.js'

export default function Home() {
  return (
    <>
      <div id="film">
        <Hero />
      </div>

      <section id="content" className={`${wrap} scroll-mt-18 py-20 sm:py-28`}>
        <div className="mb-14 grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <Title light="Cabinetry for" bold="every room in the clinic" />
          <p className="max-w-[46ch] text-lg leading-relaxed text-white/75">Choose a room, pick the cabinet you need and pay online. We make it and install it.</p>
        </div>
        <SampleNote />
        <ProductGrid />
      </section>

      <section className="border-y border-white/12 bg-panel">
        <div className={`${wrap} py-20 sm:py-28`}>
          <Title light="How buying" bold="works" className="mb-14" />
          <HowBuyingWorks />
        </div>
      </section>

      <section className="relative isolate overflow-hidden">
        <img src={image('laboratory')} alt="" loading="lazy" className="absolute inset-0 -z-10 size-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-ink via-ink/80 to-ink/25 max-sm:bg-ink/80" />
        <div className={`${wrap} py-28 sm:py-40`}>
          <Title light="Fitting out" bold="a whole clinic?" size="lg" />
          <p className="mt-7 max-w-[44ch] text-lg leading-relaxed text-white/85">We measure, design and show you the rooms in 3D before anything is made. Ask us for one price for the complete clinic.</p>
          <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5">
            <a href={page('contact/')} className={button}>
              Request a quote
            </a>
            <a href={COMPANY.phoneLink} className={`${textLink} tabular-nums`}>
              Call {COMPANY.phone}
            </a>
          </div>
        </div>
      </section>

      <section className={`${wrap} grid gap-12 py-20 sm:py-28 lg:grid-cols-[1fr_1.3fr] lg:gap-20`}>
        <div>
          <Title light="Homes and businesses," bold="renovated too" />
          <p className="mt-7">
            <a href={page('renovations/')} className={textLink}>
              About renovations
            </a>
          </p>
        </div>
        <ul className="flex flex-col gap-7 text-[clamp(1.625rem,3.6vw,2.75rem)] leading-[1.1]">
          {RENOVATIONS.map((r) => (
            <li key={r.bold} className="font-light">
              {r.light} <span className="font-bold">{r.bold}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
