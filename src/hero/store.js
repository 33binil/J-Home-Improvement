import { useSyncExternalStore } from 'react'
import { progressAt } from './scenes.js'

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
  timeListeners.forEach((fn) => fn(time))
}

let hero = null
export const registerHero = (el) => {
  hero = el
}
const range = () => hero.offsetHeight - hero.firstElementChild.offsetHeight
export const readProgress = () => (hero ? Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / range())) : 0)
export function goToTime(time) {
  if (hero) window.scrollTo({ top: hero.getBoundingClientRect().top + window.scrollY + progressAt(time) * range(), behavior: 'instant' })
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
