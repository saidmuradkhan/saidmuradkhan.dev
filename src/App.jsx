import { useCallback, useEffect, useState } from 'react'
import { content as t } from './data.js'
import { currentRole } from './role.js'
import { useNoSelect, useTheme, reducedMotion } from './hooks.jsx'
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import About from './components/About.jsx'
import Work from './components/Work.jsx'
import Projects from './components/Projects.jsx'
import Skills from './components/Skills.jsx'
import Education from './components/Education.jsx'
import Services from './components/Services.jsx'
import Contact from './components/Contact.jsx'

export default function App() {
  const [theme, chooseTheme] = useTheme()
  const [role] = useState(currentRole)

  const go = useCallback((id, { instant = false } = {}) => {
    const behavior = instant || reducedMotion() ? 'instant' : 'smooth'
    if (id === 'top') window.scrollTo({ top: 0, behavior })
    else document.getElementById(id)?.scrollIntoView({ behavior })
  }, [])

  // Honour links like /#projects: the page is rendered by the client, after the browser looked for the id.
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (!id) return
    go(id, { instant: true })
    history.replaceState(null, '', window.location.pathname + window.location.search)
  }, [go])

  useNoSelect()

  // Move focus past the header nav.
  const skipToMain = (e) => {
    e.preventDefault()
    document.getElementById('main')?.focus({ preventScroll: true })
    go('main', { instant: true })
  }

  return (
    <>
      <a href="#main" className="skip-link" onClick={skipToMain}>{t.skip}</a>
      <Header t={t} theme={theme} setTheme={chooseTheme} go={go} />
      <main id="main" tabIndex={-1}>
        <Hero t={t.hero} name={t.name} go={go} role={role} />
        <Work t={t.work} />
        <Projects t={t.projects} role={role} />
        <About t={t.about} />
        <Skills t={t.skills} />
        <Education t={t.edu} />
        <Services t={t.services} />
      </main>
      <Contact t={t.contact} name={t.name} go={go} />
    </>
  )
}
