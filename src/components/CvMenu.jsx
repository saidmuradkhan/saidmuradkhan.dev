import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { cvs } from '../data.js'

// Split button: the main part downloads the CV for the current role (Full-Stack by default), the arrow opens the other versions.
export default function CvMenu({ t, role }) {
  const [open, setOpen] = useState(false)
  const [up, setUp] = useState(false)
  const ref = useRef(null)
  const menu = useRef(null)
  const toggleRef = useRef(null)
  const viaKeyboard = useRef(false)
  const menuId = useId()
  const main = cvs.find((cv) => cv.key === role) || cvs[0]
  const list = [main, ...cvs.filter((cv) => cv !== main)]

  // Open upwards when the list would run past the bottom of the window and there is more room above.
  useLayoutEffect(() => {
    if (!open) return
    const button = ref.current.getBoundingClientRect()
    const below = window.innerHeight - button.bottom
    setUp(below < menu.current.offsetHeight + 16 && button.top > below)
  }, [open])

  // disclosure opened from the keyboard: move focus to the first link
  useEffect(() => {
    if (open && viaKeyboard.current) ref.current?.querySelector('.cv-item')?.focus()
    viaKeyboard.current = false
  }, [open])

  useEffect(() => {
    if (!open) return
    const onDown = (e) => { if (!ref.current?.contains(e.target)) setOpen(false) }
    const onKey = (e) => { if (e.key === 'Escape') { setOpen(false); toggleRef.current?.focus() } }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey) }
  }, [open])

  return (
    <div className={`cv-split ${open ? 'open' : ''}`} ref={ref}>
      <a href={main.file} className="btn cv-main" download>{t.ctaCv}</a>
      <button ref={toggleRef} type="button" className="btn cv-toggle" aria-label={t.cvMenu} aria-expanded={open} aria-controls={menuId}
        onClick={(e) => { viaKeyboard.current = e.detail === 0; setOpen((v) => !v) }}>
        <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      {open && (
        <div className={`cv-menu${up ? ' up' : ''}`} id={menuId} ref={menu}>
          <p className="cv-menu-head">{t.cvPick}</p>
          {list.map((cv) => (
            <a key={cv.key} href={cv.file} download className="cv-item" onClick={() => setOpen(false)}>
              <span>{cv.label}</span>
              {cv === main && <span className="cv-tag">{t.cvBest}</span>}
            </a>
          ))}
        </div>
      )}
    </div>
  )
}
