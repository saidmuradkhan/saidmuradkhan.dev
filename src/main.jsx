import { Component, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Route, routes } from './routes.jsx'
import { content } from './data.js'
import { currentRole } from './role.js'
import { startStats } from './stats.js'
import NotFound from './components/NotFound.jsx'
import './fonts.css'
import './styles.css'

class ErrorBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(error) { console.error(error) }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="boot-fail">
        <h1>This page didn't load properly.</h1>
        <a className="btn btn-fill" href="/">Reload</a>
      </div>
    )
  }
}

if ('scrollRestoration' in history) history.scrollRestoration = 'manual'

const path = window.location.pathname.replace(/[/]index[.]html$/, '/').replace(/[/]+$/, '') || '/'
const route = routes.find((r) => r.path === path)
// already set in the prerendered files; needed for the dev server
if (route) document.title = content.meta[route.page].title

startStats({ role: currentRole() })

// The opening animation starts on the prerendered page; the copy React draws carries on from the same moment.
const opening = document.getAnimations?.().find((a) => a.animationName === 'rise')
if (opening?.currentTime) document.documentElement.style.setProperty('--seen', `-${Math.round(opening.currentTime)}ms`)

// index.html is prerendered (SSR) for crawlers only; the client discards it and re-renders from scratch.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      {route ? <Route route={route} /> : <NotFound />}
    </ErrorBoundary>
  </StrictMode>,
)
