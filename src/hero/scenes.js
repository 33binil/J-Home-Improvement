// All timing for the hero. Times are seconds in the 10-second film.

export const FPS = 120 // frame rate of the files in public/film
export const FRAME_COUNT = 1197

// `show` = [fade in start, fully in, fade out start, fully out]
// `side` = where the title sits on laptops. On phones it is always bottom left.
// `focus` = where the film stops and holds for this scene. Keep it inside the fully visible part of `show`.
export const SCENES = [
  { id: 'drawer', name: 'Drawer', start: 0, focus: 1.5 },
  { id: 'operatory', name: 'Operatory', start: 2.5, focus: 3.6, show: [2.95, 3.15, 3.9, 4.08], side: 'left', lines: ['Dental', 'Operatory'], last: 'Cabinet' },
  { id: 'sterilization', name: 'Sterilization', start: 4.6, focus: 5.7, show: [5.1, 5.3, 5.95, 6.12], side: 'right', lines: ['Sterilization'], last: 'Cabinet' },
  { id: 'laboratory', name: 'Laboratory', start: 6.5, focus: 7.6, show: [7.05, 7.25, 7.85, 8.02], side: 'right', lines: ['Dental', 'Laboratory'], last: 'Cabinet' },
  { id: 'xray', name: 'X-ray room', start: 8.3, focus: 9.15, show: [8.68, 8.88, 9.25, 9.42], side: 'left', lines: ['X-Ray', 'Room'], last: 'Cabinetry' },
  { id: 'logo', name: 'Logo', start: 9.4, focus: 9.96 },
]
export const LOGO_IN = [9.32, 9.68]

// The film holds at the start and then at every scene. One scroll moves one stop.
export const STOPS = [0, ...SCENES.map((s) => s.focus)]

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
