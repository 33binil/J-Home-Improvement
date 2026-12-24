import { PageHead } from '../layout/Layout.jsx'
import { textLink, Title, wrap } from '../layout/parts.jsx'
import StepList from '../layout/StepList.jsx'
import { image, page } from '../site.js'

export default function Services() {
  return (
    <>
      <PageHead light="Designed, made" bold="and installed" picture={image('sink')}>
        One company takes your clinic cabinetry from the first measurement to the finished room.
      </PageHead>

      <section className={`${wrap} py-24 sm:py-32`}>
        <Title light="How a project" bold="runs" />
        <div className="mt-14">
          <StepList detailed />
        </div>
      </section>

      <section className="border-t border-white/12 bg-panel">
        <div className={`${wrap} grid gap-16 py-24 sm:py-32 md:grid-cols-2`}>
          <div className="flex flex-col items-start gap-6">
            <Title light="Complete clinic" bold="cabinetry" size="sm" />
            <p className="max-w-[46ch] text-lg leading-relaxed text-white/75">Fitting out a whole clinic? We handle the cabinetry for all of its rooms as one project, so everything matches.</p>
            <a href={page('shop/')} className={textLink}>
              Shop by room
            </a>
          </div>
          <div className="flex flex-col items-start gap-6">
            <Title light="Replacement" bold="and upgrades" size="sm" />
            <p className="max-w-[46ch] text-lg leading-relaxed text-white/75">Already open? We replace or upgrade the cabinetry you have, one room or several.</p>
            <a href={page('contact/')} className={textLink}>
              Ask about your clinic
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
