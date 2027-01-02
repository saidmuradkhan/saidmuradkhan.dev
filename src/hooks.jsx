import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'

export const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Page text can be highlighted while the mouse button is down, but the highlight goes away on release
// and nothing is copied. Form fields keep working. Touch screens get `user-select: none` in the CSS.
const isField = (el) => !!el?.closest?.('input, textarea, [contenteditable]')

export function useNoSelect() {
  useEffect(() => {
    let down = false
    const clear = () => { if (!isField(document.activeElement)) window.getSelection()?.removeAllRanges() }
    const onDown = () => { down = true }
    const onUp = () => { down = false; clear() }
    const onChange = () => { if (!down) clear() } // Ctrl+A and other keyboard selections
    const block = (e) => { if (!isField(e.target)) e.preventDefault() }
    document.addEventListener('mousedown', onDown)
    window.addEventListener('mouseup', onUp)
    window.addEventListener('blur', onUp)
    document.addEventListener('dragend', onUp) // dragging a link ends without a mouseup
    document.addEventListener('selectionchange', onChange)
    document.addEventListener('copy', block)
    return () => {
      document.removeEventListener('mousedown', onDown)
      window.removeEventListener('mouseup', onUp)
      window.removeEventListener('blur', onUp)
      document.removeEventListener('dragend', onUp)
      document.removeEventListener('selectionchange', onChange)
      document.removeEventListener('copy', block)
    }
  }, [])
}

const read = (k, fallback) => { try { return localStorage.getItem(k) || fallback } catch { return fallback } }
const save = (k, v) => { try { localStorage.setItem(k, v) } catch { /* private mode */ } }
const THEME_COLOR = { dark: '#1c1c1b', light: '#fbfbfa' }
// Same order as public/theme.js: saved choice, otherwise the OS preference.
const initialTheme = () => {
  const stored = read('theme', '')
  if (stored === 'light' || stored === 'dark') return stored
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: light)').matches) return 'light'
  return 'dark'
}

export function useTheme() {
  const [theme, setTheme] = useState(initialTheme)
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', THEME_COLOR[theme]))
  }, [theme])
  // persist only an explicit choice, so first-time visitors keep following the OS setting
  const choose = (v) => {
    save('theme', v)
    // the whole page fades from one theme to the other
    if (document.startViewTransition && !reducedMotion()) document.startViewTransition(() => flushSync(() => setTheme(v))).ready.catch(() => {}) // a second click skips the first fade
    else setTheme(v)
  }
  return [theme, choose]
}
