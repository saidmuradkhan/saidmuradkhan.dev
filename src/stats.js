// Visitor statistics through Vercel Web Analytics: no cookies, and only the site owner sees them in the
// Vercel dashboard. Named events need a paid plan, so clicks are sent as page views under /click/...
// and appear in the same "Pages" list (/click/cv/React_Frontend, /click/project/jobtrack/live).
const HOST = 'saidmuradkhan.dev'
const OFF = 'stats-off'

// ?stats=off leaves this browser out of the statistics, ?stats=on brings it back.
function optedOut(search) {
  try {
    const choice = new URLSearchParams(search).get('stats')
    if (choice === 'off') localStorage.setItem(OFF, '1')
    if (choice === 'on') localStorage.removeItem(OFF)
    return !!localStorage.getItem(OFF)
  } catch { return false }
}

// The name of a clicked link, or null when it is not worth counting. Never includes anything a visitor typed.
export function clickPath(href, project) {
  let url
  try { url = new URL(href, `https://${HOST}`) } catch { return null }
  const cv = url.pathname.match(/^\/cv\/Said_Muradkhan_CV_(\w+)\.pdf$/)
  if (cv) return `/click/cv/${cv[1]}`
  if (url.protocol === 'mailto:') return '/click/contact/email'
  if (project && url.hostname !== HOST) return `/click/project/${project}/${url.hostname === 'github.com' ? 'github' : 'live'}`
  if (project && !url.pathname.startsWith('/work/') && !url.pathname.startsWith('/az/')) return `/click/project/${project}/live`
  if (url.hostname === HOST) return null
  return `/click/link/${url.hostname.replace(/^www\./, '')}`
}

export function startStats({ role }) {
  if (location.hostname !== HOST || optedOut(location.search)) return
  window.va = window.va || ((...args) => { (window.vaq = window.vaq || []).push(args) })
  const view = (path) => window.va('pageview', { path, route: path })
  const page = location.pathname
  view(page)
  if (role && role !== 'fullstack') view(`/click/role/${role}`)

  const script = document.createElement('script')
  script.src = '/_vercel/insights/script.js'
  script.defer = true
  script.dataset.disableAutoTrack = '1'
  document.head.append(script)

  // Capture phase: some handlers stop the event before it reaches the document.
  const onClick = (e) => {
    const video = e.target.closest?.('[data-video]')
    if (video) return view(`/click/video/${video.dataset.video}`)
    const link = e.target.closest?.('a[href]')
    const path = link && clickPath(link.href, link.closest('[data-project]')?.dataset.project)
    if (path) view(path)
  }
  document.addEventListener('click', onClick, true)
  document.addEventListener('auxclick', (e) => { if (e.button === 1) onClick(e) }, true)
}
