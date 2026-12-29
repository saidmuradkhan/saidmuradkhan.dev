import { useCallback, useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import { getContent } from './data.js'
import { currentRole } from './role.js'
import { useMagnetic, useNoSelect, useReveal, useTheme, reducedMotion } from './hooks.jsx'
import Preloader from './components/Preloader.jsx'
import Cursor from './components/Cursor.jsx'
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import Marquee from './components/Marquee.jsx'
import About from './components/About.jsx'
import Work from './components/Work.jsx'
import Projects from './components/Projects.jsx'
import Skills from './components/Skills.jsx'
import Education from './components/Education.jsx'
import Services from './components/Services.jsx'
import Contact from './components/Contact.jsx'

export default function App({ lang = 'en' }) {
  const [theme, chooseTheme] = useTheme()
  const [loaded, setLoaded] = useState(false)
  const lenis = useRef(null)
  const t = getContent(lang)
  const [role] = useState(currentRole)

  useEffect(() => {
    if (reducedMotion()) return
    const l = new Lenis({
      lerp: 0.09,
      // Let the terminal and the message box scroll natively, but only once it actually has overflowing output;
      // otherwise the wheel/touch belongs to the page.
      prevent: (node) => (node.classList?.contains('term-body') || node.tagName === 'TEXTAREA') && node.scrollHeight > node.clientHeight + 1,
    })
    lenis.current = l
    let raf
    const loop = (time) => { l.raf(time); raf = requestAnimationFrame(loop) }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); l.destroy() }
  }, [])

  useEffect(() => {
    if (loaded) lenis.current?.start()
    else lenis.current?.stop()
  }, [loaded])

  const go = useCallback((id, { instant = false } = {}) => {
    const el = id === 'top' ? 0 : document.getElementById(id)
    const behavior = instant ? 'instant' : 'smooth'
    if (lenis.current) lenis.current.scrollTo(el, instant ? { immediate: true, force: true } : { offset: 0, duration: 1.4 })
    else if (el) el.scrollIntoView({ behavior })
    else window.scrollTo({ top: 0, behavior })
  }, [])

  // Honour links like /#projects once the preloader has handed over.
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (!loaded || !id) return
    if (document.getElementById(id)) go(id, { instant: true })
    history.replaceState(null, '', window.location.pathname + window.location.search)
  }, [loaded, go])

  useReveal([loaded])
  useMagnetic()
  useNoSelect()

  // Move focus past the header nav; Lenis owns the scroll, so the jump goes through go().
  const skipToMain = (e) => {
    e.preventDefault()
    document.getElementById('main')?.focus({ preventScroll: true })
    go('main', { instant: true })
  }

  return (
    <>
      <a href="#main" className="skip-link" onClick={skipToMain}>{t.skip}</a>
      <Preloader label={t.loading} name={t.name} lang={lang} onDone={() => setLoaded(true)} />
      <Cursor />
      <div className="grain" aria-hidden="true" />
      <Header t={t} theme={theme} setTheme={chooseTheme} go={go} />
      <main id="main" tabIndex={-1}>
        <Hero t={t.hero} name={t.name} ready={loaded} go={go} role={role} />
        <Marquee />
        <About t={t.about} term={t.term} go={go} />
        <Work t={t.work} lang={lang} />
        <Projects t={t.projects} lang={lang} role={role} />
        <Skills t={t.skills} />
        <Education t={t.edu} />
        <Services t={t.services} />
      </main>
      <Contact t={t.contact} name={t.name} go={go} />
    </>
  )
}
