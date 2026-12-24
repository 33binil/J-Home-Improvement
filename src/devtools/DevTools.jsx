import { useEffect, useRef, useState } from 'react'
import { FPS, FRAME_COUNT, SCENES, sceneAt } from '../hero/scenes.js'
import { goToStop } from '../hero/stepper.js'
import { film, onTime, setPref, usePrefs } from '../hero/store.js'

const row = 'flex w-full items-center justify-between gap-6 rounded-md px-3 py-2 text-left'
const action = `${row} cursor-pointer hover:bg-white/8 focus-visible:bg-white/10 focus-visible:outline-none`

function Chevron({ back }) {
  return (
    <svg viewBox="0 0 16 16" className={`size-4 text-white/45 ${back ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="m6 3 5 5-5 5" />
    </svg>
  )
}

function Gear() {
  return (
    <svg viewBox="0 0 24 24" className="size-4 text-white/60" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="3.2" />
      <path strokeLinejoin="round" d="M10.3 3h3.4l.5 2.6 1.7.7 2.2-1.5 2.4 2.4-1.5 2.2.7 1.7 2.6.5v3.4l-2.6.5-.7 1.7 1.5 2.2-2.4 2.4-2.2-1.5-1.7.7-.5 2.6h-3.4l-.5-2.6-1.7-.7-2.2 1.5-2.4-2.4L5 17.2l-.7-1.7L1.700 15v-3.4l2.600-.5L5 9.400 3.500 7.200l2.400-2.400 2.200 1.500 1.700-.7z" transform="translate(.6 -.9) scale(.96)" />
    </svg>
  )
}

const Info = ({ label, value }) => (
  <div className={`${row} text-white/55`}>
    <span>{label}</span>
    <span className="tabular-nums">{value}</span>
  </div>
)

const Header = ({ title, onBack }) => (
  <button type="button" onClick={onBack} aria-label={`Back from ${title}`} className={`${action} mb-1 justify-start gap-2! border-b border-white/12`}>
    <Chevron back />
    {title}
  </button>
)

// Polls four times a second instead of re-rendering on every scroll frame.
function useLive() {
  const [, tick] = useState(0)
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 250)
    return () => clearInterval(t)
  }, [])
}

function NavigationInspector({ onBack }) {
  useLive()
  const active = sceneAt(film.time).id
  return (
    <>
      <Header title="Navigation Inspector" onBack={onBack} />
      {SCENES.map((s, i) => (
        <button key={s.id} type="button" onClick={() => goToStop(i + 1)} aria-current={s.id === active} className={`${action} ${s.id === active ? 'text-white' : 'text-white/55'}`}>
          <span className="flex items-center gap-2.5">
            <span className={`size-1.5 rounded-full ${s.id === active ? 'bg-brand' : 'bg-white/20'}`} />
            {s.name}
          </span>
          <span className="text-white/45 tabular-nums">{s.start.toFixed(1)}s</span>
        </button>
      ))}
    </>
  )
}

function RouteInfo({ onBack }) {
  useLive()
  return (
    <>
      <Header title="Route Info" onBack={onBack} />
      <Info label="Route" value={window.location.pathname} />
      <Info label="Mode" value={import.meta.env.MODE} />
      <Info label="Scene" value={sceneAt(film.time).name} />
      <Info label="Frame" value={`${film.frame + 1} / ${FRAME_COUNT}`} />
      <Info label="Viewport" value={`${window.innerWidth} × ${window.innerHeight}`} />
      <Info label="Film" value={film.set === 'tall' ? 'Phone 9:16' : 'Laptop 16:9'} />
      <Info label="Downloaded" value={`${Math.round(film.loaded * 100)}%`} />
    </>
  )
}

function Choice({ label, value, options, onChange }) {
  return (
    <label className={row}>
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="rounded-md border border-white/15 bg-black px-2 py-1 text-white">
        {options.map(([v, text]) => (
          <option key={v} value={v}>
            {text}
          </option>
        ))}
      </select>
    </label>
  )
}

function Preferences({ onBack }) {
  const prefs = usePrefs()
  return (
    <>
      <Header title="Preferences" onBack={onBack} />
      <Choice label="Play between stops" value={String(prefs.smooth)} onChange={(v) => setPref('smooth', v === 'true')} options={[['true', 'On'], ['false', 'Off']]} />
      <Choice label="Position" value={prefs.corner} onChange={(v) => setPref('corner', v)} options={[['left', 'Left'], ['right', 'Right']]} />
    </>
  )
}

export default function DevTools() {
  const { corner } = usePrefs()
  const [open, setOpen] = useState(false)
  const [view, setView] = useState('main')
  const root = useRef(null)
  const ring = useRef(null)

  useEffect(() => onTime((time) => ring.current?.setAttribute('stroke-dashoffset', 100 - (time * FPS * 100) / FRAME_COUNT)), [])

  useEffect(() => {
    if (!open) return
    const key = (e) => e.key === 'Escape' && setOpen(false)
    const outside = (e) => !root.current.contains(e.target) && setOpen(false)
    window.addEventListener('keydown', key)
    window.addEventListener('pointerdown', outside)
    return () => {
      window.removeEventListener('keydown', key)
      window.removeEventListener('pointerdown', outside)
    }
  }, [open])

  const back = () => setView('main')

  return (
    <div ref={root} className={`fixed bottom-5 z-50 flex flex-col gap-2.5 text-sm ${corner === 'left' ? 'left-5 items-start' : 'right-5 items-end'}`}>
      {open && (
        <div id="devtools-menu" role="region" aria-label="Developer tools" className="w-[min(17rem,calc(100vw-2.5rem))] overflow-hidden rounded-xl border border-white/18 bg-[#0a0a0a] text-white shadow-2xl">
          {view === 'main' && (
            <>
              <div className="p-1.5">
                <Info label="Bundler" value={`Vite ${__VITE_VERSION__}`} />
                <Info label="Hot Reload" value={import.meta.hot ? 'Enabled' : 'Disabled'} />
                <button type="button" className={action} onClick={() => setView('nav')}>
                  Navigation Inspector <Chevron />
                </button>
                <button type="button" className={action} onClick={() => setView('route')}>
                  Route Info <Chevron />
                </button>
              </div>
              <div className="border-t border-white/18 bg-black p-1.5">
                <button type="button" className={action} onClick={() => setView('prefs')}>
                  Preferences <Gear />
                </button>
              </div>
            </>
          )}
          {view !== 'main' && (
            <div className="p-1.5">
              {view === 'nav' && <NavigationInspector onBack={back} />}
              {view === 'route' && <RouteInfo onBack={back} />}
              {view === 'prefs' && <Preferences onBack={back} />}
            </div>
          )}
        </div>
      )}
      <button
        type="button"
        aria-label="Developer tools"
        aria-expanded={open}
        aria-controls="devtools-menu"
        onClick={() => {
          setOpen(!open)
          setView('main')
        }}
        className="relative grid size-10 cursor-pointer place-items-center rounded-full bg-black text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        <svg viewBox="0 0 40 40" className="absolute inset-0 -rotate-90" fill="none" strokeWidth="1.5">
          <circle cx="20" cy="20" r="19" stroke="#ffffff30" />
          <circle ref={ring} cx="20" cy="20" r="19" stroke="#bc40f6" pathLength="100" strokeDasharray="100" strokeDashoffset="100" />
        </svg>
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="square">
          <path d="M7 5v14M17 5v14M7 12h10" />
        </svg>
      </button>
    </div>
  )
}
