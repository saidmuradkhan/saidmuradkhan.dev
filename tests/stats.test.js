import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { clickPath, startStats } from '../src/stats.js'
import { cvs, getContent, roles } from '../src/data.js'

test('names clicks on CVs, projects and contacts', () => {
  assert.equal(clickPath('/cv/Said_Muradkhan_CV_React_Frontend.pdf'), '/click/cv/React_Frontend')
  assert.equal(clickPath('https://jobs.saidmuradkhan.dev', 'jobtrack'), '/click/project/jobtrack/live')
  assert.equal(clickPath('https://github.com/saidmuradkhan/jobtrack', 'jobtrack'), '/click/project/jobtrack/github')
  assert.equal(clickPath('/pocketdesk', 'pocketdesk'), '/click/project/pocketdesk/live')
  assert.equal(clickPath('https://www.linkedin.com/in/x/'), '/click/link/linkedin.com')
  assert.equal(clickPath('mailto:someone@example.com'), '/click/contact/email')
})

test('ordinary navigation is not a click event', () => {
  for (const href of ['/az', '#contact', '/work/spec-taxi', 'http://[']) assert.equal(clickPath(href), null, href)
  assert.equal(clickPath('/work/jobtrack', 'jobtrack'), null)
  assert.equal(clickPath('/az/work/jobtrack', 'jobtrack'), null)
})

test('every CV has a role with a title in both languages and five real projects', () => {
  assert.deepEqual(Object.keys(roles).sort(), cvs.map((cv) => cv.key).sort())
  const ids = getContent('en').projects.items.map((p) => p.id)
  assert.equal(new Set(ids).size, ids.length)
  for (const [role, list] of Object.entries(roles)) {
    assert.equal(new Set(list).size, 5, role)
    for (const id of list) assert.ok(ids.includes(id), `${role}: ${id}`)
    for (const lang of ['en', 'az']) assert.ok(getContent(lang).hero.role[role], `${lang} ${role}`)
  }
})

test('every CV links to its own version of the site', () => {
  for (const { key } of cvs) {
    const meta = JSON.parse(readFileSync(new URL(`../cv-src/${key}.html`, import.meta.url), 'utf8').match(/<!--(.*?)-->/s)[1])
    assert.ok(meta.file.endsWith('.pdf'))
  }
  assert.match(readFileSync(new URL('../cv-src/partials/header.html', import.meta.url), 'utf8'), /\?role=\{\{role\}\}/)
})

test('loads both Vercel scripts on the live site only, and not after ?stats=off', () => {
  const load = (hostname, search = '') => {
    const added = []
    const saved = new Map()
    globalThis.location = { hostname, search, pathname: '/az' }
    globalThis.localStorage = { getItem: (k) => saved.get(k) ?? null, setItem: (k, v) => saved.set(k, v), removeItem: (k) => saved.delete(k) }
    globalThis.window = {}
    globalThis.document = { createElement: () => ({ dataset: {} }), head: { append: (el) => added.push(el) }, addEventListener() {} }
    try { startStats({}) } finally { for (const k of ['location', 'localStorage', 'window', 'document']) delete globalThis[k] }
    return added.map((el) => [el.src, { ...el.dataset }])
  }
  assert.deepEqual(load('saidmuradkhan.dev'), [
    ['/_vercel/insights/script.js', { disableAutoTrack: '1' }],
    ['/_vercel/speed-insights/script.js', { route: '/az' }],
  ])
  assert.deepEqual(load('localhost'), [])
  assert.deepEqual(load('saidmuradkhan.dev', '?stats=off'), [])
})
