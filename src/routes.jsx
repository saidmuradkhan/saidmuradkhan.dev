import App from './App.jsx'
import CaseStudy from './components/CaseStudy.jsx'

// Every React page of the site; scripts/prerender.js writes one HTML file per entry.
export const routes = [
  { path: '/', lang: 'en', page: 'home' },
  { path: '/az', lang: 'az', page: 'home' },
  { path: '/work/jobtrack', lang: 'en', page: 'jobtrack' },
  { path: '/az/work/jobtrack', lang: 'az', page: 'jobtrack' },
  { path: '/work/spec-taxi', lang: 'en', page: 'specTaxi' },
  { path: '/az/work/spec-taxi', lang: 'az', page: 'specTaxi' },
]

const pages = { home: App, specTaxi: CaseStudy, jobtrack: CaseStudy }

export function Route({ route }) {
  const Page = pages[route.page]
  return <Page lang={route.lang} page={route.page} />
}
