import { STOPS } from './scenes.js'
import { film, getPrefs, setTime } from './store.js'

// One calm scroll plays the film to the next stop, where it slows down and holds. A fast scroll, or
// scrolling again before it gets there, runs it on through the stops at the speed of the scroll.
// The page position moves along with it, so the scrollbar, and the sections below the hero, work normally.

const SPEED = 1.3 // film speed for a calm scroll: 1 = as filmed, higher = faster
const FASTEST = 4.5 // times SPEED, for the hardest scrolling
const START = 4.5 // how quickly the film gets up to speed
const BRAKE = 1.9 // how quickly it slows down before a stop: lower = softer
const PAUSE = 160 // ms without wheel events that ends a scroll. Trackpads keep sending them after the fingers lift.
const KEEP_GOING = 300 // px of non-stop scrolling that passes a stop: lower = passes stops more easily
const FAST = 2.5 // px per ms. Scrolling below this is calm, and stops at the next text.
const FAST_PASS = 1300 // px scrolled at a fast speed that passes a stop: lower = passes stops more easily
const SWIPE = 28 // px a finger must move

let current = null
export const goToStop = (index) => current?.(index)

export function attachStepper(section) {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)')
  const listeners = new AbortController()
  const { signal } = listeners
  const last = STOPS.length - 1
  let index = 0
  let direction = 0 // of the film while it plays, 0 when it holds
  let velocity = 0 // film seconds per second
  let boost = 1 // times SPEED. Rises with the scroll speed and eases off after it.
  let lastStep = 0
  let raf = 0
  let used = false // has the visitor done anything yet?

  const range = () => section.offsetHeight - section.firstElementChild.offsetHeight
  const passed = () => -section.getBoundingClientRect().top
  const pinned = () => passed() > -2 && passed() < range() + 2
  const nearest = () => Math.min(last, Math.max(0, Math.round((passed() / range()) * last)))
  const alignPage = () => window.scrollTo({ top: window.scrollY - passed() + (index / last) * range(), behavior: 'instant' })

  function hold() {
    cancelAnimationFrame(raf)
    raf = 0
    direction = 0
    velocity = 0
    boost = 1
    setTime(STOPS[index])
  }

  function play(to) {
    index = to
    if (still.matches || !getPrefs().smooth || !used || film.time === STOPS[to]) return hold()
    direction = Math.sign(STOPS[to] - film.time)
    // Every stop to pass on the way makes the film run faster.
    const passing = STOPS.filter((t) => (t - film.time) * direction > 0.01 && (STOPS[to] - t) * direction > 0.01).length
    hurry(1 + passing * 1.2)
    if (raf) return // already running: it heads for the new stop without a pause
    let previous = performance.now()
    const tick = (now) => {
      const delta = Math.min(0.05, Math.max(0.001, (now - previous) / 1000))
      previous = now
      const left = STOPS[index] - film.time
      boost = Math.max(1, boost - (boost - 1) * delta * 0.7)
      const brake = BRAKE * boost ** 1.5
      const start = START * boost
      // As fast as allowed, but never too fast to brake in time for the stop.
      const wanted = Math.sign(left) * Math.min(SPEED * boost, Math.sqrt(2 * brake * Math.abs(left)))
      const braking = velocity * left > 0 && Math.abs(wanted) < Math.abs(velocity)
      velocity = braking ? wanted : velocity + Math.min(start * delta, Math.max(-start * delta, wanted - velocity))
      const move = velocity * delta
      if (Math.abs(left) < 0.003 || (move * left > 0 && Math.abs(move) >= Math.abs(left))) return hold()
      setTime(Math.min(STOPS[last], Math.max(0, film.time + move)))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
  }

  const hurry = (times) => {
    boost = Math.min(FASTEST, Math.max(boost, times))
  }
  // Scroll speed in px per ms
  const hurryFor = (speed) => hurry(1 + Math.max(0, speed - 1.5) * 0.5)

  function goTo(to) {
    used = true
    play(to)
    alignPage()
  }

  // Before the first stop and after the last one the page scrolls as usual.
  const holds = (way) => pinned() && (direction !== 0 || (way > 0 ? index < last : index > 0))

  function step(way) {
    lastStep = performance.now()
    if (direction === way) hurry(boost + 0.6)
    let to = index + way
    // Turning round while it plays: back to the stop just passed, not the one it was heading for.
    if (direction === -way) to = way < 0 ? STOPS.findLastIndex((t) => t < film.time) : STOPS.findIndex((t) => t > film.time)
    goTo(Math.min(last, Math.max(0, to)))
  }

  // Mouse wheel and trackpad
  let lastEvent = 0
  let way = 0
  let total = 0 // px in this scroll
  let count = 0 // events in this scroll
  let peak = 0
  let low = 0 // smallest event since the peak
  let recent = [] // the last few event sizes
  let steady = 0 // px scrolled by hand lately. Fading trackpad momentum does not count.
  let speed = 0 // px per ms
  let fast = 0 // px scrolled at a fast speed since the last step
  let spent = '' // what this scroll was used for: 'step', 'page', or nothing yet
  window.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX) || !e.deltaY) return // zoom, sideways
      const size = Math.abs(e.deltaY) * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1)
      const sign = Math.sign(e.deltaY)
      const gap = e.timeStamp - lastEvent
      // Leftover momentum only ever fades. Once it has, a clear rise means the fingers are back.
      const again = low < peak * 0.6 && size > low * 1.8 + 6
      if (gap > PAUSE || sign !== way || again) {
        if (sign !== way) steady = 0
        total = 0
        count = 0
        peak = 0
        recent = []
        spent = ''
        if (gap > PAUSE || sign !== way) speed = fast = 0
      }
      lastEvent = e.timeStamp
      way = sign
      total += size
      count++
      if (size >= peak) peak = low = size
      else low = Math.min(low, size)
      // A mouse wheel sends few, large events. A trackpad sends a stream of small ones.
      const click = gap > 40 && size >= 30
      const byHand = click || size >= Math.max(0, ...recent) * 0.93
      recent = [...recent.slice(-7), size]
      // A single wheel click is large but not fast, so a gap counts as at least a tenth of a second then.
      speed += (size / (gap > PAUSE ? 100 : Math.min(100, Math.max(8, gap))) - speed) * 0.35
      if (speed > FAST && !click) fast += size
      steady *= Math.exp(-gap / 800)
      if (byHand) steady += click ? Math.max(100, size) * 1.6 : size * 0.45

      if (!holds(sign)) {
        // Momentum left over from the last step must not carry on down the page.
        if (spent === 'step' && pinned()) e.preventDefault()
        else spent = 'page'
        return
      }
      e.preventDefault()
      // While the film plays, one more wheel click is not yet a new scroll, but a new trackpad stroke is.
      const enough = direction === sign ? count >= 4 && total >= 40 : total >= (direction ? 40 : 4)
      const fresh = !spent && enough
      // Momentum may carry a moving film past stops, but never sets a resting one off again.
      const onward = spent !== 'page' && (steady > KEEP_GOING || (direction === sign && fast > FAST_PASS))
      if (fresh || onward) {
        spent = 'step'
        steady = 0
        fast = 0
        step(sign)
      }
      if (direction === sign) hurryFor(speed)
    },
    { passive: false, signal },
  )

  // Touch: one swipe, one step
  let touch = null
  window.addEventListener(
    'touchstart',
    (e) => {
      touch = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, at: e.timeStamp, mode: '' } : null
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
        if (!holds(Math.sign(dy))) return
        step(Math.sign(dy))
        touch.from = dy
      }
      if (touch.from === undefined || direction !== Math.sign(dy)) return
      const speed = Math.abs(dy) / Math.max(16, e.timeStamp - touch.at)
      hurryFor(speed * 1.5) // fingers move less than wheels
      // A long fast swipe passes a stop as well.
      if (speed > 1.5 && Math.abs(dy - touch.from) > window.innerHeight * 0.3 && holds(Math.sign(dy))) {
        touch.from = dy
        step(Math.sign(dy))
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
      if (!e.repeat || performance.now() - lastStep > 300) step(sign)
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
