import { FRAME_COUNT } from './scenes.js'

const url = (set, i) => `${import.meta.env.BASE_URL}frames/${set}/${String(i).padStart(3, '0')}.webp`

const PARALLEL_DOWNLOADS = 8
const DECODED_LIMIT = 40 // decoded frames kept in memory
const LOOK_AHEAD = 8
const PARALLEL_DECODES = 6 // keeps a fast scroll from queueing frames it has already passed

// Every 16th frame first, then the gaps. Scrolling works within moments and sharpens up as the rest arrives.
function downloadOrder() {
  const seen = new Set()
  for (const step of [16, 8, 4, 2, 1]) for (let i = 0; i < FRAME_COUNT; i += step) seen.add(i)
  seen.add(FRAME_COUNT - 1)
  return [...seen]
}

export class FrameSequence {
  constructor(set, onReady) {
    this.set = set
    this.onReady = onReady
    this.files = new Array(FRAME_COUNT).fill(null)
    this.loaded = 0
    this.bitmaps = new Map()
    this.decoding = new Set()
    this.wanted = 0
    this.abort = new AbortController()
    this.queue = downloadOrder()
    for (let i = 0; i < PARALLEL_DOWNLOADS; i++) this.download()
  }

  async download() {
    while (this.queue.length && !this.abort.signal.aborted) {
      const i = this.queue.shift()
      for (let attempt = 0; attempt < 3 && !this.files[i]; attempt++) {
        try {
          const res = await fetch(url(this.set, i), { signal: this.abort.signal })
          if (!res.ok) throw new Error(`Frame ${i}: ${res.status}`)
          this.files[i] = await res.blob()
          this.loaded++
          if (Math.abs(i - this.wanted) <= LOOK_AHEAD || this.loaded === 1) this.want(this.wanted, 0)
        } catch {
          if (this.abort.signal.aborted) return
          await new Promise((r) => setTimeout(r, 400 * (attempt + 1)))
        }
      }
    }
  }

  nearestFile(i) {
    for (let d = 0; d < FRAME_COUNT; d++) {
      if (this.files[i - d]) return i - d
      if (this.files[i + d]) return i + d
    }
    return -1
  }

  // Ask for frame i and get the ones ahead of it ready too.
  // `step` = frames moved since the last tick, negative going back. A fast scroll prepares every 2nd to 4th frame.
  want(i, step) {
    this.wanted = i
    this.decode(this.nearestFile(i))
    const stride = Math.min(4, Math.max(1, Math.round(Math.abs(step))))
    for (let k = 1; k <= LOOK_AHEAD; k++) {
      if (step >= 0) this.decode(i + k * stride)
      if (step <= 0 || k === 1) this.decode(i - k * stride)
    }
  }

  async decode(i) {
    if (!this.files[i] || this.bitmaps.has(i) || this.decoding.has(i) || this.decoding.size >= PARALLEL_DECODES) return
    this.decoding.add(i)
    try {
      const bitmap = await createImageBitmap(this.files[i])
      if (this.abort.signal.aborted) return bitmap.close()
      this.bitmaps.set(i, bitmap)
      this.trim()
    } catch {
      this.files[i] = null // unreadable file: fall back to its neighbours
    } finally {
      this.decoding.delete(i)
    }
    if (!this.abort.signal.aborted) this.onReady() // draws it, and starts the next decode
  }

  trim() {
    while (this.bitmaps.size > DECODED_LIMIT) {
      let far = -1
      for (const i of this.bitmaps.keys()) if (far < 0 || Math.abs(i - this.wanted) > Math.abs(far - this.wanted)) far = i
      this.bitmaps.get(far).close()
      this.bitmaps.delete(far)
    }
  }

  get(i) {
    return this.bitmaps.get(i)
  }

  // Closest decoded frame to the one asked for. While moving, only frames between the one on screen
  // and the one asked for count, so the film never flickers backwards.
  best(shown, moving) {
    const lo = Math.min(shown, this.wanted)
    const hi = Math.max(shown, this.wanted)
    let index = -1
    for (const i of this.bitmaps.keys()) {
      if (moving && (i < lo || i > hi)) continue
      if (index < 0 || Math.abs(i - this.wanted) < Math.abs(index - this.wanted)) index = i
    }
    return index < 0 ? null : { index, bitmap: this.bitmaps.get(index) }
  }

  destroy() {
    this.abort.abort()
    for (const b of this.bitmaps.values()) b.close()
    this.bitmaps.clear()
  }
}

// One high-resolution still, fetched only when scrolling stops on a large or Retina screen.
export async function loadSharpFrame(i, signal) {
  const res = await fetch(url('sharp', i), { signal })
  if (!res.ok) throw new Error(`Sharp frame ${i}: ${res.status}`)
  return createImageBitmap(await res.blob())
}

export const posterUrl = (set) => url(set, 0)
