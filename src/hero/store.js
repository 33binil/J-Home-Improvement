import { useSyncExternalStore } from 'react'
import { FPS, FRAME_COUNT } from './scenes.js'

// Values that change every frame stay outside React, so scrolling never re-renders the page.
export const film = { time: 0, frame: 0, set: '', loaded: 0 }

const timeListeners = new Set()
export function onTime(fn) {
  timeListeners.add(fn)
  fn(film.time)
  return () => timeListeners.delete(fn)
}
export function setTime(time) {
  film.time = time
  film.frame = Math.min(FRAME_COUNT - 1, Math.round(time * FPS))
  timeListeners.forEach((fn) => fn(time))
}

// Developer menu preferences
const KEY = 'j-home-dev-prefs'
const DEFAULTS = { smooth: true, corner: 'left' }
const enabled = import.meta.env.DEV || import.meta.env.VITE_DEVTOOLS === 'true'
let prefs = DEFAULTS
if (enabled) {
  try {
    prefs = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY)) }
  } catch {
    /* storage blocked: use the defaults */
  }
}
const prefListeners = new Set()
export const getPrefs = () => prefs
export function setPref(name, value) {
  prefs = { ...prefs, [name]: value }
  try {
    localStorage.setItem(KEY, JSON.stringify(prefs))
  } catch {
    /* keep it for this visit only */
  }
  prefListeners.forEach((fn) => fn())
}
const subscribe = (fn) => {
  prefListeners.add(fn)
  return () => prefListeners.delete(fn)
}
export const usePrefs = () => useSyncExternalStore(subscribe, getPrefs)
