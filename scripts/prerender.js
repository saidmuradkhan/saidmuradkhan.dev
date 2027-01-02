import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createServer, loadEnv } from 'vite'

const dist = new URL('../dist/', import.meta.url)
const site = loadEnv('production', process.cwd(), 'VITE_').VITE_SITE_URL?.replace(/\/+$/, '')
if (!site) throw new Error('VITE_SITE_URL is not set (see .env)')

const esc = (v) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const url = (path) => `${site}${path}`
// index.html is written for the English home page; every other route swaps the title,
// description and URLs. A pattern that no longer matches stops the build instead of shipping wrong tags.
function page(template, route, { render, content }) {
  const { title, description } = content.meta[route.page]
  let html = template
  const swap = (from, to) => {
    if (!(typeof from === 'string' ? html.includes(from) : from.test(html))) throw new Error(`prerender: ${from} not found in index.html`)
    html = html.replace(from, () => to)
  }
  swap('<!--app-html-->', render(route))
  if (route.path === '/') return html
  swap(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
  swap(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${url(route.path)}" />`)
  const meta = (key, value) => swap(new RegExp(`<meta (name|property)="${key}"[^>]*>`), `<meta ${key.startsWith('og:') ? 'property' : 'name'}="${key}" content="${esc(value)}" />`)
  meta('description', description)
  meta('og:url', url(route.path))
  for (const p of ['og', 'twitter']) { meta(`${p}:title`, title); meta(`${p}:description`, description) }
  if (route.page !== 'home') meta('og:type', 'article')
  return html
}

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
let routes, cvs
try {
  const server = await vite.ssrLoadModule('/src/entry-server.jsx')
  ;({ routes, cvs } = server)
  const template = await readFile(new URL('index.html', dist), 'utf8')
  for (const route of routes) {
    const out = new URL(`.${route.path === '/' ? '' : route.path}/index.html`, dist)
    await mkdir(new URL('.', out), { recursive: true })
    await writeFile(out, page(template, route, server))
  }
} finally {
  await vite.close()
}

// PocketDesk page: point the download links at the newest release's files. Release file names
// carry the version, so they are looked up at build time; if GitHub can't be reached the links
// fall back to the releases page.
{
  const releases = 'https://github.com/saidmuradkhan/pocketdesk/releases/latest'
  const links = { WIN: releases, MAC: releases, LINUX: releases, APK: releases, VER: 'latest' }
  try {
    const res = await fetch('https://api.github.com/repos/saidmuradkhan/pocketdesk/releases/latest', {
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-build' },
      signal: AbortSignal.timeout(10000),
    })
    if (!res.ok) throw new Error(`GitHub API ${res.status}`)
    const rel = await res.json()
    const find = (re) => rel.assets.find((a) => re.test(a.name))?.browser_download_url
    links.WIN = find(/Setup-.*\.exe$/) || releases
    links.MAC = find(/\.dmg$/) || releases
    links.LINUX = find(/\.AppImage$/) || releases
    links.APK = find(/\.apk$/) || releases
    links.VER = rel.tag_name.replace(/^v/, '')
  } catch (e) {
    console.warn(`PocketDesk release lookup failed, linking to the releases page: ${e.message}`)
  }
  const file = new URL('pocketdesk/index.html', dist)
  const html = await readFile(file, 'utf8')
  await writeFile(file, html.replace(/__PD_(WIN|MAC|LINUX|APK|VER)__/g, (_, k) => links[k]))
}

await writeFile(new URL('robots.txt', dist), `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`)
// Every React page, the PocketDesk page and every CV variant,
// so the PDFs can show up in search on their own.
const today = new Date().toISOString().slice(0, 10)
const entries = [...routes.map((r) => r.path), '/pocketdesk', ...cvs.map((cv) => cv.file)]
await writeFile(new URL('sitemap.xml', dist), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map((path) => `  <url>
    <loc>${url(path)}</loc>
    <lastmod>${today}</lastmod>
  </url>`).join('\n')}
</urlset>
`)

console.log(`prerendered ${routes.length} pages, wrote robots.txt + sitemap.xml for ${site}`)
