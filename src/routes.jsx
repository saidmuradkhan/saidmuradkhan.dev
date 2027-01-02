import App from './App.jsx'
import CaseStudy from './components/CaseStudy.jsx'

// Every React page of the site; scripts/prerender.js writes one HTML file per entry.
export const routes = [
  { path: '/', page: 'home' },
  { path: '/work/jobtrack', page: 'jobtrack' },
  { path: '/work/spec-taxi', page: 'specTaxi' },
]

const pages = { home: App, specTaxi: CaseStudy, jobtrack: CaseStudy }

export function Route({ route }) {
  const Page = pages[route.page]
  return <Page page={route.page} />
}
