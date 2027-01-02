import { useEffect, useState } from 'react'

// The order of the sections on the page. Phones show the four a visitor is most likely to want.
const SECTIONS = ['work', 'projects', 'about', 'skills', 'education', 'services', 'contact']
const MAIN = ['work', 'projects', 'services', 'contact']

export function ThemeButton({ label, theme, setTheme }) {
  return (
    <button className="theme-btn" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={label}>
      {theme === 'dark' ? (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="4.5" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
      ) : (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" /></svg>
      )}
    </button>
  )
}

// The section under the bar, so its link can be marked.
function useCurrentSection() {
  const [current, setCurrent] = useState(null)
  useEffect(() => {
    const seen = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) setCurrent(e.target.id)
        else setCurrent((c) => (c === e.target.id ? null : c))
      }
    }, { rootMargin: '-30% 0px -69% 0px' })
    SECTIONS.forEach((id) => { const el = document.getElementById(id); if (el) seen.observe(el) })
    return () => seen.disconnect()
  }, [])
  return current
}

export default function Header({ t, theme, setTheme, go }) {
  const current = useCurrentSection()
  return (
    <header className="topbar home">
      <div className="wrap">
        <a href="/" className="logo" onClick={(e) => { e.preventDefault(); go('top') }}>{t.name.first} {t.name.last}</a>
        <nav aria-label={t.sections}>
          {SECTIONS.map((id) => (
            <a key={id} href={`#${id}`} className={MAIN.includes(id) ? undefined : 'wide-only'} aria-current={current === id ? 'true' : undefined}
              onClick={(e) => { e.preventDefault(); go(id) }}>{t.nav[id]}</a>
          ))}
        </nav>
        <ThemeButton label={t.theme} theme={theme} setTheme={setTheme} />
      </div>
    </header>
  )
}
