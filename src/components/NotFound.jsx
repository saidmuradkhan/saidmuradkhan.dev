import { useEffect } from 'react'
import { content, links } from '../data.js'

export default function NotFound() {
  const name = `${content.name.first} ${content.name.last}`

  useEffect(() => {
    document.title = `Page not found — ${name}`
    const robots = document.createElement('meta')
    robots.name = 'robots'
    robots.content = 'noindex'
    document.head.appendChild(robots)
    return () => robots.remove()
  }, [name])

  return (
    <div className="nf wrap">
      <header className="nf-bar">
        <a className="logo" href="/">{name}</a>
      </header>
      <main className="nf-main">
        <h1 className="nf-head">This page doesn't exist.</h1>
        <p className="nf-text">The link may be broken, or the page may have moved. Everything I've built is on the home page.</p>
        <div className="nf-actions">
          <a className="btn btn-fill" href="/">Back to home</a>
          <a className="btn" href="/#projects">See my work</a>
        </div>
      </main>
      <footer className="nf-bar muted">
        <span>© {new Date().getFullYear()} {name}</span>
        <a href={`mailto:${links.email}`}>{links.email}</a>
      </footer>
    </div>
  )
}
