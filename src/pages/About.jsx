import { PageHead } from '../layout/Layout.jsx'
import { textLink, Title, wrap } from '../layout/parts.jsx'
import { COMPANY, image, page } from '../site.js'

export default function About() {
  return (
    <>
      <PageHead light="About" bold="J Home Improvement">
        {COMPANY.name} builds custom cabinetry for dental clinics and renovates homes and businesses.
      </PageHead>
      <section className={`${wrap} grid gap-12 py-24 sm:py-32 lg:grid-cols-2 lg:items-center lg:gap-20`}>
        <img src={image('laboratory-small')} srcSet={`${image('laboratory-small')} 960w, ${image('laboratory')} 1920w`} sizes="(min-width: 1024px) 45vw, 100vw" alt="Dental laboratory workbench with drawers and wall cabinets" width="960" height="540" className="w-full" />
        <div className="flex flex-col gap-6 text-lg leading-relaxed text-white/80">
          <Title light="Built around" bold="your clinic" className="mb-2 text-white" />
          <p className="max-w-[52ch]">Every room in a dental clinic asks for something different. A sterilization area has to keep clean and dirty instruments apart. A lab needs benches. An operatory needs storage within reach of the chair.</p>
          <p className="max-w-[52ch]">So we start with the room. We measure it, design the cabinets for it, show you the result in 2D and 3D, then make and install them.</p>
          <a href={page('services/')} className={`${textLink} self-start text-white`}>
            How a project runs
          </a>
        </div>
      </section>
      <p className={`${wrap} -mt-14 pb-10 text-sm text-white/60`}>Pictures are design renderings.</p>
      <section className="border-t border-white/12 bg-panel">
        <div className={`${wrap} grid gap-10 py-24 sm:py-32 lg:grid-cols-2 lg:gap-20`}>
          <Title light="Homes and" bold="businesses" />
          <div className="flex flex-col items-start gap-6 text-lg leading-relaxed text-white/80">
            <p className="max-w-[52ch]">We also take on residential and commercial renovations and repairs, kitchens, bathrooms and finished basements.</p>
            <a href={page('renovations/')} className={`${textLink} text-white`}>
              See renovations
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
