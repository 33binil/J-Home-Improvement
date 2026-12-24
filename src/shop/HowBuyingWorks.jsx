const STEPS = [
  { name: 'Choose', text: 'Pick a cabinet, choose the type and add it to your cart.' },
  { name: 'Pay online', text: 'Pay by card on a secure Stripe page.' },
  { name: 'We fit it', text: 'We contact you to measure on site, then make and install it.' },
]

export default function HowBuyingWorks() {
  return (
    <ol className="grid gap-10 md:grid-cols-3 md:gap-8">
      {STEPS.map((s, i) => (
        <li key={s.name} className="border-t-2 border-brand pt-5">
          <h3 className="text-2xl font-light">
            {i + 1}. <span className="font-bold">{s.name}</span>
          </h3>
          <p className="mt-2 max-w-[36ch] text-lg leading-relaxed text-white/75">{s.text}</p>
        </li>
      ))}
    </ol>
  )
}
