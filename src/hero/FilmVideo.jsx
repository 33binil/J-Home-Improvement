import { useEffect, useRef, useState } from 'react'
import { ScrubVideo } from './ScrubVideo.js'
import { film, onTime } from './store.js'

const TALL = '(max-aspect-ratio: 4/5)'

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
    film.set = set
    film.loaded = 0
    // The small preview makes the film work within moments. The full film replaces it when it arrives.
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

    const off = onTime((time) => {
      for (const video of videos) video.seek(time)
    })

    return () => {
      off()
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
