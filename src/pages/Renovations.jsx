import { PageHead } from '../layout/Layout.jsx'
import { textLink, Title, wrap } from '../layout/parts.jsx'
import { page, RENOVATIONS } from '../site.js'

export default function Renovations() {
  return (
    <>
      <PageHead light="Residential and" bold="commercial renovations">
        Renovation work for homes and businesses, alongside our dental clinic cabinetry.
      </PageHead>
      <div className={`${wrap} py-24 sm:py-32`}>
        {RENOVATIONS.map((r) => (
          <section key={r.bold} className="grid gap-6 border-b border-white/15 py-12 first:pt-0 last:border-0 last:pb-0 md:grid-cols-2 md:items-center md:gap-12">
            <Title light={r.light} bold={r.bold} />
            <p className="max-w-[46ch] text-lg leading-relaxed text-white/75">{r.text}</p>
          </section>
        ))}
        <p className="mt-16 text-lg text-white/75">
          Fitting out a dental clinic?{' '}
          <a href={page('shop/')} className={`${textLink} text-white`}>
            Shop clinic cabinetry
          </a>
        </p>
      </div>
    </>
  )
}
