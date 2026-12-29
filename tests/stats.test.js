import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { clickPath } from '../src/stats.js'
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
