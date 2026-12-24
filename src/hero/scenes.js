// All timing for the hero. Times are seconds in the 10-second film.

export const FPS = 120 // frame rate of the files in public/film
export const FRAME_COUNT = 1197
export const SCROLL_LENGTH_VH = 900 // longer = slower scroll

// `show` = [fade in start, fully in, fade out start, fully out]
// `side` = where the title sits on laptops. On phones it is always bottom left.
// `focus` = the still used by the developer menu and by reduced-motion mode
export const SCENES = [
  { id: 'drawer', name: 'Drawer', start: 0, focus: 1.5 },
  { id: 'operatory', name: 'Operatory', start: 2.5, focus: 3.6, show: [2.95, 3.15, 3.9, 4.08], side: 'left', lines: ['Dental', 'Operatory'], last: 'Cabinet' },
  { id: 'sterilization', name: 'Sterilization', start: 4.6, focus: 5.7, show: [5.1, 5.3, 5.95, 6.12], side: 'right', lines: ['Sterilization'], last: 'Cabinet' },
  { id: 'laboratory', name: 'Laboratory', start: 6.5, focus: 7.6, show: [7.05, 7.25, 7.85, 8.02], side: 'right', lines: ['Dental', 'Laboratory'], last: 'Cabinet' },
  { id: 'xray', name: 'X-ray room', start: 8.3, focus: 9.15, show: [8.68, 8.88, 9.25, 9.42], side: 'left', lines: ['X-Ray', 'Room'], last: 'Cabinetry' },
  { id: 'logo', name: 'Logo', start: 9.4, focus: 9.96 },
]
export const LOGO_IN = [9.32, 9.68]

// Scroll progress -> film time. Cabinets get more scroll distance than the turns between them.
const PACE = [
  [0, 0], [0.13, 1.3], [0.2, 1.75], [0.26, 2.3], [0.32, 3.0], [0.46, 4.1], [0.52, 5.15],
  [0.65, 6.1], [0.71, 7.1], [0.82, 8.0], [0.87, 8.75], [0.95, 9.38], [0.985, 9.96], [1, 9.96],
]

// Monotone cubic, so speed changes are never abrupt.
const SLOPES = (() => {
  const n = PACE.length
  const d = []
  const m = new Array(n).fill(0)
  for (let i = 0; i < n - 1; i++) d[i] = (PACE[i + 1][1] - PACE[i][1]) / (PACE[i + 1][0] - PACE[i][0])
  m[0] = d[0]
  for (let i = 1; i < n - 1; i++) if (d[i - 1] * d[i] > 0) m[i] = (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])
  return m
})()

export function timeAt(p) {
  let i = 0
  while (i < PACE.length - 2 && p > PACE[i + 1][0]) i++
  const [x0, y0] = PACE[i]
  const [x1, y1] = PACE[i + 1]
  const h = x1 - x0
  const t = Math.min(1, Math.max(0, (p - x0) / h))
  return y0 + (y1 - y0) * (3 * t * t - 2 * t * t * t) + h * (SLOPES[i] * (t * t * t - 2 * t * t + t) + SLOPES[i + 1] * (t * t * t - t * t))
}

export function progressAt(time) {
  let lo = 0
  let hi = 1
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2
    if (timeAt(mid) < time) lo = mid
    else hi = mid
  }
  return hi
}

export function ramp(v, from, to) {
  const t = Math.min(1, Math.max(0, (v - from) / (to - from)))
  return t * t * (3 - 2 * t)
}
export const titleOpacity = (time, [a, b, c, d]) => ramp(time, a, b) * (1 - ramp(time, c, d))

export function sceneAt(time) {
  let current = SCENES[0]
  for (const s of SCENES) if (time >= s.start) current = s
  return current
}
