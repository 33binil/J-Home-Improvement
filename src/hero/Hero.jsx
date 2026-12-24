import { useEffect, useRef } from 'react'
import FilmVideo from './FilmVideo.jsx'
import { LOGO_IN, ramp, SCENES, STOPS, titleOpacity } from './scenes.js'
import { attachStepper } from './stepper.js'
import { onTime } from './store.js'
import logo from '../assets/logo.svg'

const TITLES = SCENES.filter((s) => s.lines)

const show = (el, opacity) => {
  if (!el) return
  el.style.opacity = opacity
  el.style.visibility = opacity < 0.002 ? 'hidden' : 'visible'
}

export default function Hero() {
  const section = useRef(null)
  const titles = useRef({})
  const hint = useRef(null)
  const shade = useRef(null)
  const mark = useRef(null)

  useEffect(() => {
    const off = onTime((time) => {
      for (const s of TITLES) show(titles.current[s.id], titleOpacity(time, s.show))
      show(hint.current, 1 - ramp(time, 0.1, 0.5))
      show(shade.current, ramp(time, ...LOGO_IN) * 0.74)
      show(mark.current, ramp(time, LOGO_IN[0] + 0.06, LOGO_IN[1]))
    })
    const detach = attachStepper(section.current)
    return () => {
      off()
      detach()
    }
  }, [])

  return (
    <section ref={section} className="relative bg-black" style={{ height: `${STOPS.length * 100}vh` }}>
      <div className="sticky top-0 h-lvh w-full overflow-hidden">
        <FilmVideo />

        {/* The headline is part of the film, inside the drawer. This copy is for search engines and screen readers. */}
        <h1 className="sr-only">Home Improvement: dental clinic cabinetry, built around your clinic</h1>

        {TITLES.map((s) => (
          <div
            key={s.id}
            ref={(el) => {
              titles.current[s.id] = el
            }}
            style={{ opacity: 0 }}
            className={`pointer-events-none absolute bottom-[16svh] left-7 border-l-[3px] border-brand pl-4 landscape:top-[45%] landscape:bottom-auto landscape:-translate-y-1/2 landscape:pl-[1.4vw] ${
              s.side === 'left' ? 'landscape:left-[5.5vw]' : 'landscape:right-[5vw] landscape:left-auto'
            }`}
          >
            <h2 className="text-[clamp(1.625rem,7.4vw,3.25rem)] leading-[1.12] font-light landscape:text-[clamp(1.25rem,3.1vw,4rem)]">
              {s.lines.map((line) => (
                <span key={line} className="block">
                  {line}{' '}
                </span>
              ))}
              <span className="block font-bold">{s.last}</span>
            </h2>
          </div>
        ))}

        <div ref={shade} style={{ opacity: 0 }} className="pointer-events-none absolute inset-0 bg-black" />
        <div ref={mark} style={{ opacity: 0 }} className="pointer-events-none absolute inset-x-0 top-0 flex h-svh items-center justify-center">
          <img src={logo} alt="Home Improvement" className="h-[min(50svh,72vw)] w-auto" />
        </div>

        <p ref={hint} className="pointer-events-none absolute inset-x-0 top-[calc(100svh-3.75rem)] text-center text-sm text-white/75">
          Scroll to step inside
        </p>
      </div>
    </section>
  )
}
