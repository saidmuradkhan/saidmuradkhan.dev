import { Component, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Route, routes } from './routes.jsx'
import { getContent } from './data.js'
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
        <p className="mono">Something went wrong</p>
        <h1>This page didn't load properly.</h1>
        <a className="btn btn-fill" href="/">Reload</a>
      </div>
    )
  }
}

if ('scrollRestoration' in history) history.scrollRestoration = 'manual'

const path = window.location.pathname.replace(/[/]index[.]html$/, '/').replace(/[/]+$/, '') || '/'
const route = routes.find((r) => r.path === path)
if (route) {
  // already set in the prerendered files; needed for the dev server
  document.documentElement.lang = route.lang
  document.title = getContent(route.lang).meta[route.page].title
}

startStats({ role: currentRole() })

// index.html is prerendered (SSR) for crawlers only; the client discards it and re-renders from scratch.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      {route ? <Route route={route} /> : <NotFound />}
    </ErrorBoundary>
  </StrictMode>,
)
