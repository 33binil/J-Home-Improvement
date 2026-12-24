import { MOST } from './cart.js'

const step = 'grid size-12 cursor-pointer place-items-center text-xl transition-colors hover:bg-white/10 disabled:cursor-default disabled:text-white/30 disabled:hover:bg-transparent'

export default function Quantity({ value, onChange, label }) {
  return (
    <div role="group" aria-label={`Quantity, ${label}`} className="inline-flex items-center rounded-sm border border-white/45">
      <button type="button" aria-label="One less" disabled={value <= 1} onClick={() => onChange(value - 1)} className={step}>
        −
      </button>
      <output aria-live="polite" className="w-9 text-center font-semibold tabular-nums">
        {value}
      </output>
      <button type="button" aria-label="One more" disabled={value >= MOST} onClick={() => onChange(value + 1)} className={step}>
        +
      </button>
    </div>
  )
}
