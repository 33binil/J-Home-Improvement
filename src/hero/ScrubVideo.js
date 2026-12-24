import { FPS } from './scenes.js'

// A paused video that is moved by hand: seek( time ) shows that moment and nothing plays on its own.
export class ScrubVideo {
  constructor(video, src, { onProgress, onReady } = {}) {
    this.video = video
    this.target = 0
    this.ready = false
    this.abort = new AbortController()
    const { signal } = this.abort
    video.muted = true
    // One seek at a time. When it lands, go straight to wherever the scroll is by then.
    video.addEventListener(
      'seeked',
      () => {
        if (!this.ready) {
          this.ready = true
          onReady?.()
        }
        this.move()
      },
      { signal },
    )
    // iPhones draw nothing until a video has played once. In Low Power Mode that also needs a touch.
    window.addEventListener('touchend', () => this.prime(), { signal, once: true, passive: true })
    this.load(src, onProgress)
  }

  // The whole file is held in memory, so seeking never waits for the network.
  async load(src, onProgress) {
    const { signal } = this.abort
    for (let attempt = 0; attempt < 3 && !signal.aborted; attempt++) {
      try {
        const res = await fetch(src, { signal })
        if (!res.ok) throw new Error(`${src}: ${res.status}`)
        const size = Number(res.headers.get('content-length'))
        const parts = []
        let received = 0
        const reader = res.body.getReader()
        for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
          parts.push(chunk.value)
          received += chunk.value.length
          if (size) onProgress?.(Math.min(1, received / size))
        }
        if (signal.aborted) return
        onProgress?.(1)
        this.objectUrl = URL.createObjectURL(new Blob(parts, { type: 'video/mp4' }))
        this.video.addEventListener('loadeddata', () => this.prime(), { signal, once: true })
        this.video.src = this.objectUrl
        this.video.load()
        return
      } catch {
        if (!signal.aborted) await new Promise((r) => setTimeout(r, 500 * (attempt + 1)))
      }
    }
  }

  async prime() {
    if (this.video.readyState < 2) return
    try {
      await this.video.play()
    } catch {
      /* autoplay refused: seeking still works in most browsers */
    }
    if (this.abort.signal.aborted) return
    this.video.pause()
    this.move(true)
  }

  seek(time) {
    this.target = time
    this.move()
  }

  move(force = false) {
    const { video } = this
    if (video.readyState < 1 || video.seeking || !video.paused) return
    // Aim at the middle of a frame, so rounding can never show its neighbour.
    const time = (Math.round(this.target * FPS) + 0.5) / FPS
    if (force || Math.abs(video.currentTime - time) > 0.25 / FPS) video.currentTime = time
  }

  destroy() {
    this.abort.abort()
    this.video.removeAttribute('src')
    this.video.load()
    if (this.objectUrl) URL.revokeObjectURL(this.objectUrl)
  }
}
