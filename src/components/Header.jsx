import { useEffect, useRef, useState } from 'react'
import { localePath } from '../data.js'

const SECTIONS = ['about', 'work', 'projects', 'skills', 'education', 'services', 'contact']

export function TopActions({ t, theme, setTheme, path }) {
  const { code, lang, label } = t.switchTo
  return (
    <div className="top-actions">
      <a className="theme-btn lang-btn" href={localePath(lang, path)} hrefLang={lang} lang={lang} aria-label={label} title={label} data-magnetic>{code}</a>
      <button
        className="theme-btn"
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        aria-label={t.theme}
        data-magnetic
      >
        {theme === 'dark' ? (
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="4.5" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
        ) : (
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" /></svg>
        )}
      </button>
    </div>
  )
}

export default function Header({ t, theme, setTheme, go }) {
  const [active, setActive] = useState('')
  const [hidden, setHidden] = useState(false)
  const [open, setOpen] = useState(false)
  const bar = useRef(null)
  const dock = useRef(null)
  const toggle = useRef(null)

  useEffect(() => {
    let last = 0
    const onScroll = () => {
      const y = scrollY
      const max = document.documentElement.scrollHeight - innerHeight
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? y / max : 0})`
      setHidden(y > 200 && y > last)
      last = y
      let cur = ''
      for (const id of SECTIONS) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top < innerHeight * 0.45) cur = id
      }
      setActive(cur)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // The section list on small screens closes on Escape, on a tap outside and when focus leaves it.
  useEffect(() => {
    if (!open) return
    const outside = (e) => { if (!dock.current?.contains(e.target)) setOpen(false) }
    const onKey = (e) => { if (e.key === 'Escape') { setOpen(false); toggle.current?.focus() } }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const link = (e, id) => { e.preventDefault(); setOpen(false); go(id) }

  return (
    <>
      <div className="progress" ref={bar} />
      <header className={`topbar ${hidden ? 'hide' : ''}`}>
        <a href="#top" className="logo" onClick={(e) => link(e, 'top')} data-magnetic>
          SM<span>{"{ }"}</span>
        </a>
        <TopActions t={t} theme={theme} setTheme={setTheme} path="/" />
      </header>

      {/* Wide screens show every section in a row. Where the row cannot fit, the bar holds the
          current section and the contact link, and the full list opens above it. */}
      <nav className={`dock ${open ? 'open' : ''}`} aria-label={t.sections} ref={dock}>
        <div className="dock-links" id="dock-links">
          {SECTIONS.map((id) => (
            <a key={id} href={`#${id}`} className={active === id ? 'on' : ''} aria-current={active === id ? 'true' : undefined} onClick={(e) => link(e, id)}>
              {t.nav[id]}
            </a>
          ))}
        </div>
        <div className="dock-bar">
          <button type="button" ref={toggle} className="dock-toggle" aria-expanded={open} aria-controls="dock-links" onClick={() => setOpen(!open)}>
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M2 5h12M2 11h12" /></svg>
            <span>{t.nav[active] || t.sections}</span>
          </button>
          <a href="#contact" className="dock-cta" onClick={(e) => link(e, 'contact')}>{t.nav.contact}</a>
        </div>
      </nav>
    </>
  )
}
