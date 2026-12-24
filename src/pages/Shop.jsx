import { PageHead } from '../layout/Layout.jsx'
import { Title, wrap } from '../layout/parts.jsx'
import HowBuyingWorks from '../shop/HowBuyingWorks.jsx'
import ProductGrid, { SampleNote } from '../shop/ProductGrid.jsx'

export default function Shop() {
  return (
    <>
      <PageHead light="Shop clinic" bold="cabinetry" compact>
        Choose a room, pick the cabinet you need and pay online.
      </PageHead>
      <section className={`${wrap} py-16 sm:py-20`}>
        <SampleNote />
        <ProductGrid heading="h2" />
        <p className="mt-12 text-sm text-white/60">Pictures are design renderings.</p>
      </section>
      <section className="border-t border-white/12 bg-panel">
        <div className={`${wrap} py-20 sm:py-28`}>
          <Title light="How buying" bold="works" className="mb-14" />
          <HowBuyingWorks />
        </div>
      </section>
    </>
  )
}
