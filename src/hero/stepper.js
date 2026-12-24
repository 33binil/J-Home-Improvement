import { STOPS } from './scenes.js'
import { film, getPrefs, setTime } from './store.js'

// One scroll plays the film to the next stop and holds there, however hard or long the scroll is.
// The page position moves along with it, so the scrollbar, and the sections below the hero, work normally.

const PACE = 1.1 // seconds to play one second of film: higher = slower
const LONGEST = 2.6 // seconds, for jumps across several stops
const EASE = 0.3 // share of the time spent speeding up, and again slowing down
const PAUSE = 160 // ms without wheel events that ends a scroll. Trackpads keep sending them after the fingers lift.
const SWIPE = 28 // px a finger must move

// Speeds up, runs at an even pace, slows down.
function ease(t) {
  const top = 1 / (1 - EASE)
  if (t < EASE) return (top * t * t) / (2 * EASE)
  if (t > 1 - EASE) return 1 - (top * (1 - t) ** 2) / (2 * EASE)
  return top * (t - EASE / 2)
}

let current = null
export const goToStop = (index) => current?.(index)

export function attachStepper(section) {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)')
  const listeners = new AbortController()
  const { signal } = listeners
  const last = STOPS.length - 1
  let index = 0
  let direction = 0 // of the film while it plays, 0 when it holds
  let raf = 0
  let used = false // has the visitor done anything yet?

  const range = () => section.offsetHeight - section.firstElementChild.offsetHeight
  const passed = () => -section.getBoundingClientRect().top
  const pinned = () => passed() > -2 && passed() < range() + 2
  const nearest = () => Math.min(last, Math.max(0, Math.round((passed() / range()) * last)))
  const alignPage = () => window.scrollTo({ top: window.scrollY - passed() + (index / last) * range(), behavior: 'instant' })

  function play(to) {
    cancelAnimationFrame(raf)
    index = to
    const from = film.time
    const distance = STOPS[to] - from
    direction = Math.sign(distance)
    if (!distance) return
    if (still.matches || !getPrefs().smooth || !used) {
      direction = 0
      setTime(STOPS[to])
      return
    }
    const length = Math.min(LONGEST, Math.max(0.5, Math.abs(distance) * PACE)) * 1000
    const start = performance.now()
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / length))
      setTime(t < 1 ? from + distance * ease(t) : STOPS[to])
      if (t < 1) raf = requestAnimationFrame(tick)
      else direction = 0
    }
    raf = requestAnimationFrame(tick)
  }

  function goTo(to) {
    used = true
    play(to)
    alignPage()
  }

  // Before the first stop and after the last one the page scrolls as usual.
  const holds = (way) => pinned() && (direction !== 0 || (way > 0 ? index < last : index > 0))

  // While the film plays, more scrolling the same way is ignored. Scrolling back turns it round.
  function step(way) {
    if (direction === way) return
    goTo(Math.min(last, Math.max(0, index + way)))
  }

  // Mouse wheel and trackpad
  let lastEvent = 0
  let way = 0
  let total = 0
  let average = 0
  let spent = '' // what this scroll was used for: 'step', 'page', or nothing yet
  window.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX) || !e.deltaY) return // zoom, sideways
      const size = Math.abs(e.deltaY) * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1)
      const sign = Math.sign(e.deltaY)
      // Leftover momentum only ever fades, so a clear rise means a new flick.
      const flick = !direction && size > average * 2.5 + 15
      if (e.timeStamp - lastEvent > PAUSE || sign !== way || (spent && flick)) {
        total = 0
        average = size
        spent = ''
      }
      lastEvent = e.timeStamp
      way = sign
      total += size
      average += (size - average) * 0.3

      if (!holds(sign)) {
        // Momentum left over from the last step must not carry on down the page.
        if (spent === 'step' && pinned()) e.preventDefault()
        else spent = 'page'
        return
      }
      e.preventDefault()
      if (spent || total < 4 || (direction === -sign && total < 40)) return
      spent = 'step'
      step(sign)
    },
    { passive: false, signal },
  )

  // Touch: one swipe, one step
  let touch = null
  window.addEventListener(
    'touchstart',
    (e) => {
      touch = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, mode: '' } : null
    },
    { passive: true, signal },
  )
  window.addEventListener(
    'touchmove',
    (e) => {
      if (!touch || e.touches.length > 1) return
      const dy = touch.y - e.touches[0].clientY
      const dx = touch.x - e.touches[0].clientX
      // The first movement decides whether this swipe is ours or the browser's.
      if (!touch.mode && (dx || dy)) touch.mode = Math.abs(dy) >= Math.abs(dx) && holds(Math.sign(dy)) ? 'step' : 'native'
      if (touch.mode === 'native') return
      if (e.cancelable) e.preventDefault()
      if (touch.mode === 'step' && Math.abs(dy) > SWIPE) {
        touch.mode = 'done'
        if (holds(Math.sign(dy))) step(Math.sign(dy))
      }
    },
    { passive: false, signal },
  )

  window.addEventListener(
    'keydown',
    (e) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return
      if (e.target.closest?.('input, select, textarea, [contenteditable]')) return
      let sign = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key]
      if (e.key === ' ' && !e.target.closest?.('button, a')) sign = e.shiftKey ? -1 : 1
      if (!sign || !holds(sign)) return
      e.preventDefault()
      if (!e.repeat) step(sign)
    },
    { signal },
  )

  // Scrollbar, Home and End, links, or the browser restoring the position after a reload
  window.addEventListener(
    'scroll',
    () => {
      const to = nearest()
      if (to !== index) play(to)
    },
    { passive: true, signal },
  )
  for (const name of ['pointerdown', 'keydown']) window.addEventListener(name, () => (used = true), { passive: true, signal })

  let width = window.innerWidth
  let height = range()
  window.addEventListener(
    'resize',
    () => {
      if (window.innerWidth === width && range() === height) return
      width = window.innerWidth
      height = range()
      if (pinned()) alignPage()
    },
    { signal },
  )

  current = goTo
  play(nearest())
  return () => {
    current = null
    cancelAnimationFrame(raf)
    listeners.abort()
  }
}
