import { STEPS } from '../site.js'

export default function StepList({ detailed = false }) {
  return (
    <ol className="border-t border-white/15">
      {STEPS.map((step, i) => (
        <li key={step.name} className={`grid grid-cols-[2.5rem_1fr] gap-x-3 border-b border-white/15 ${detailed ? 'py-7 md:grid-cols-[4rem_1fr_1.2fr] md:gap-x-8' : 'py-5'}`}>
          <span className="pt-0.5 font-semibold text-brand tabular-nums">{i + 1}</span>
          <h3 className={`font-semibold ${detailed ? 'text-xl sm:text-2xl' : 'text-lg'}`}>{step.name}</h3>
          <p className={`mt-2 max-w-[52ch] leading-relaxed text-white/75 max-md:col-start-2 ${detailed ? 'md:mt-0 md:text-lg' : 'col-start-2'}`}>{step.text}</p>
        </li>
      ))}
    </ol>
  )
}
