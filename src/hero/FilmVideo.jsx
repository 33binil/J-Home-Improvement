import { useEffect, useRef, useState } from 'react'
import { ScrubVideo } from './ScrubVideo.js'
import { FPS, FRAME_COUNT, sceneAt, timeAt } from './scenes.js'
import { film, getPrefs, readProgress, setTime } from './store.js'

const TALL = '(max-aspect-ratio: 4/5)'
const FOLLOW = 13 // how tightly the film follows the scroll: lower = softer glide, higher = quicker

const file = (name) => `${import.meta.env.BASE_URL}film/${name}`
const chooseSet = () => (window.matchMedia(TALL).matches ? 'tall' : 'wide')

export default function FilmVideo() {
  const [set, setSet] = useState(chooseSet)

  // Phones held upright use the 9:16 film, everything else the 16:9 film.
  useEffect(() => {
    const query = window.matchMedia(TALL)
    const update = () => setSet(chooseSet())
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  return (
    <div className="absolute inset-0" aria-hidden="true">
      {/* Shows at once, before the video is ready */}
      <picture>
        <source media={TALL} srcSet={file('tall.webp')} />
        <img src={file('wide.webp')} alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover" />
      </picture>
      <Film key={set} set={set} />
    </div>
  )
}

function Film({ set }) {
  const previewRef = useRef(null)
  const fullRef = useRef(null)

  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    let raf = 0
    let last = 0
    let time = -1
    let speed = 0

    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }

    film.set = set
    film.loaded = 0
    // The small preview makes scrolling work within moments. The full film replaces it when it arrives.
    const preview = new ScrubVideo(previewRef.current, file(`${set}-preview.mp4`), {
      onReady: () => (previewRef.current.style.opacity = 1),
    })
    const videos = [preview]
    const full = new ScrubVideo(fullRef.current, file(`${set}.mp4`), {
      onProgress: (part) => (film.loaded = part),
      onReady: () => {
        fullRef.current.style.opacity = 1
        videos.splice(videos.indexOf(preview), 1)
        preview.destroy()
      },
    })
    videos.push(full)

    // Moves `time` towards `goal` on a critically damped spring: it eases in as well as out, so
    // separate wheel clicks join into one glide. Exact solution, so it feels the same at any refresh rate.
    function follow(goal, delta) {
      const gap = time - goal
      const push = speed + FOLLOW * gap
      const decay = Math.exp(-FOLLOW * delta)
      time = goal + (gap + push * delta) * decay
      speed = (speed - FOLLOW * push * delta) * decay
    }

    function tick(now) {
      raf = 0
      // After a rest there is no previous tick to measure from, so assume one normal screen refresh.
      const delta = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60
      const target = timeAt(readProgress())
      const goal = still.matches ? sceneAt(target).focus : target
      const before = time
      if (time < 0 || still.matches || !getPrefs().smooth) {
        time = goal
        speed = 0
      } else follow(goal, delta)

      if (Math.abs(goal - time) < 0.001 && Math.abs(speed) < 0.02) {
        time = goal
        speed = 0
        last = 0
      } else {
        last = now
        wake()
      }

      if (time === before) return
      film.frame = Math.min(FRAME_COUNT - 1, Math.max(0, Math.round(time * FPS)))
      setTime(time)
      for (const video of videos) video.seek(time)
    }

    window.addEventListener('scroll', wake, { passive: true })
    window.addEventListener('resize', wake)
    still.addEventListener('change', wake)
    wake()

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', wake)
      window.removeEventListener('resize', wake)
      still.removeEventListener('change', wake)
      for (const video of videos) video.destroy()
    }
  }, [set])

  const layer = 'pointer-events-none absolute inset-0 size-full object-cover opacity-0'
  return (
    <>
      <video ref={previewRef} muted playsInline disablePictureInPicture disableRemotePlayback tabIndex={-1} className={layer} />
      <video ref={fullRef} muted playsInline disablePictureInPicture disableRemotePlayback tabIndex={-1} className={layer} />
    </>
  )
}
