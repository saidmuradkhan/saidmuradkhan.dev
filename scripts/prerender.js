import { readFile, writeFile } from 'node:fs/promises'
import { createServer, loadEnv } from 'vite'

const dist = new URL('../dist/', import.meta.url)
const site = loadEnv('production', process.cwd(), 'VITE_').VITE_SITE_URL?.replace(/\/+$/, '')
if (!site) throw new Error('VITE_SITE_URL is not set (see .env)')

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
try {
  const { render } = await vite.ssrLoadModule('/src/entry-server.jsx')
  const file = new URL('index.html', dist)
  const html = await readFile(file, 'utf8')
  if (!html.includes('<!--app-html-->')) throw new Error('<!--app-html--> placeholder missing in index.html')
  await writeFile(file, html.replace('<!--app-html-->', () => render()))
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
// The home page, the PocketDesk page and every CV variant, so the PDFs can show up in search on their own.
const today = new Date().toISOString().slice(0, 10)
const { cvs } = await import('../src/data.js')
const urls = ['/', '/pocketdesk', ...cvs.map((cv) => cv.file)]
await writeFile(new URL('sitemap.xml', dist), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url>
    <loc>${site}${u}</loc>
    <lastmod>${today}</lastmod>
  </url>`).join('\n')}
</urlset>
`)

console.log(`prerendered index.html, wrote robots.txt + sitemap.xml for ${site}`)
