import { useEffect, useRef, useState } from 'react'
import { FrameSequence, loadSharpFrame, posterUrl } from './FrameSequence.js'
import { FPS, FRAME_COUNT, sceneAt, timeAt } from './scenes.js'
import { film, getPrefs, readProgress, setTime } from './store.js'

const TALL = '(max-aspect-ratio: 4/5)'
const SHARP_FROM = 2100 // canvas pixels across
const FOLLOW = 13 // how tightly the film follows the scroll: lower = softer glide, higher = quicker

const chooseSet = () => (window.matchMedia(TALL).matches ? 'tall' : 'wide')

export default function FilmCanvas() {
  const canvasRef = useRef(null)
  const [set, setSet] = useState(chooseSet)

  // Phones held upright use the 9:16 film, everything else the 16:9 film.
  useEffect(() => {
    const query = window.matchMedia(TALL)
    const update = () => setSet(chooseSet())
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d', { alpha: false })
    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    let raf = 0
    let last = 0
    let time = -1
    let speed = 0
    let drawn = ''
    let shown = 0 // film position on the canvas, in frames
    let sharpTimer = 0
    let sharpRequest = null

    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const sequence = new FrameSequence(set, wake)

    function paint(bitmap, alpha = 1) {
      const { width: w, height: h } = canvas
      const scale = Math.max(w / bitmap.width, h / bitmap.height)
      const dw = bitmap.width * scale
      const dh = bitmap.height * scale
      ctx.imageSmoothingQuality = 'high'
      ctx.globalAlpha = alpha
      ctx.drawImage(bitmap, (w - dw) / 2, (h - dh) / 2, dw, dh)
      ctx.globalAlpha = 1
    }

    function cancelSharp() {
      clearTimeout(sharpTimer)
      sharpRequest?.abort()
    }

    function sharpen(frame) {
      cancelSharp()
      if (set !== 'wide' || canvas.width < SHARP_FROM) return
      sharpTimer = setTimeout(async () => {
        const request = (sharpRequest = new AbortController())
        try {
          const bitmap = await loadSharpFrame(frame, request.signal)
          if (!request.signal.aborted && film.frame === frame) {
            paint(bitmap)
            drawn = `sharp-${frame}`
          }
          bitmap.close()
        } catch {
          /* the normal frame stays on screen */
        }
      }, 160)
    }

    // Moves `time` towards `goal` on a critically damped spring: it eases in as well as out, so
    // separate wheel clicks join into one glide. Exact solution, so it feels the same at any refresh rate.
    function follow(goal, delta) {
      const gap = time - goal
      const push = speed + FOLLOW * gap
      const decay = Math.exp(-FOLLOW * delta)
      time = goal + (gap + push * delta) * decay
      speed = (speed - FOLLOW * push * delta) * decay
    }

    function draw(position, moving) {
      const from = Math.floor(position + 0.02)
      const mix = position - from
      const a = sequence.get(from)
      const b = mix > 0.02 ? sequence.get(from + 1) : null

      // Between two frames, blend them. Without this a slow scroll holds each picture, then jumps.
      if (a && (b || mix <= 0.02)) {
        const key = b ? `${from}+${mix.toFixed(2)}` : `${from}`
        shown = position
        if (drawn === key || (!b && drawn === `sharp-${from}`)) return
        paint(a)
        if (b) paint(b, mix)
        drawn = key
      } else {
        const best = sequence.best(shown, moving)
        if (!best || drawn === `${best.index}` || drawn === `sharp-${Math.round(position)}`) return
        paint(best.bitmap)
        shown = best.index
        drawn = `${best.index}`
      }
      canvas.style.opacity = 1
    }

    function tick(now) {
      raf = 0
      // After a rest there is no previous tick to measure from, so assume one normal screen refresh.
      const delta = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60
      const target = timeAt(readProgress())
      // Always come to rest on a whole frame, so the still picture is crisp.
      const goal = Math.round((still.matches ? sceneAt(target).focus : target) * FPS) / FPS
      const before = time
      if (time < 0 || still.matches || !getPrefs().smooth) {
        time = goal
        speed = 0
      } else follow(goal, delta)

      const resting = Math.abs(goal - time) < 0.001 && Math.abs(speed) < 0.02
      if (resting) {
        time = goal
        speed = 0
        last = 0
      } else {
        last = now
        wake()
      }

      const position = Math.min(FRAME_COUNT - 1, Math.max(0, time * FPS))
      const step = before < 0 ? 0 : (time - before) * FPS
      if (time !== before) {
        film.frame = Math.round(position)
        setTime(time)
        if (resting) sharpen(film.frame)
        else cancelSharp()
      }
      sequence.want(film.frame, step)
      film.loaded = sequence.loaded
      draw(position, !resting)
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(canvas.clientWidth * dpr)
      canvas.height = Math.round(canvas.clientHeight * dpr)
      drawn = ''
      sharpen(film.frame)
      wake()
    }

    film.set = set
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    window.addEventListener('scroll', wake, { passive: true })
    still.addEventListener('change', wake)

    return () => {
      cancelAnimationFrame(raf)
      cancelSharp()
      observer.disconnect()
      window.removeEventListener('scroll', wake)
      still.removeEventListener('change', wake)
      sequence.destroy()
    }
  }, [set])

  return (
    <div className="absolute inset-0" aria-hidden="true">
      {/* Shows at once, before the canvas has its first frame */}
      <picture>
        <source media={TALL} srcSet={posterUrl('tall')} />
        <img src={posterUrl('wide')} alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover" />
      </picture>
      <canvas ref={canvasRef} className="absolute inset-0 size-full opacity-0" />
    </div>
  )
}
