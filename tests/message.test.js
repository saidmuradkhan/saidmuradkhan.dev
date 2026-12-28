import { test, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { POST } from '../api/message.js'

const good = { name: 'Aysel', email: 'aysel@example.com', message: 'Salam!\nLayihə var.' }
let ip = 0
let sent
let status

beforeEach(() => {
  process.env.RESEND_API_KEY = 'test-key'
  sent = []
  status = 200
  ip++
  globalThis.fetch = async (url, options) => { sent.push({ url, ...options, json: JSON.parse(options.body) }); return new Response('{}', { status }) }
})

const post = (body, headers = {}) => POST(new Request('https://saidmuradkhan.dev/api/message', {
  method: 'POST',
  headers: { host: 'saidmuradkhan.dev', origin: 'https://saidmuradkhan.dev', 'content-type': 'application/json', 'x-real-ip': `10.0.0.${ip}`, ...headers },
  body: typeof body === 'string' ? body : JSON.stringify(body),
}))

test('sends the message with the visitor as reply-to', async () => {
  const res = await post(good)
  assert.equal(res.status, 200)
  assert.equal(sent.length, 1)
  assert.equal(sent[0].json.reply_to, good.email)
  assert.deepEqual(sent[0].json.to, ['saidmuradkhan414@gmail.com'])
  assert.match(sent[0].json.text, /Layihə var\./)
})

test('the recipient cannot be changed by the request', async () => {
  await post({ ...good, to: 'someone@example.com', from: 'x@example.com' })
  assert.deepEqual(sent[0].json.to, ['saidmuradkhan414@gmail.com'])
})

test('line breaks cannot get into the subject', async () => {
  await post({ ...good, name: 'A\r\nBcc: x@example.com' })
  assert.doesNotMatch(sent[0].json.subject, /[\r\n]/)
})

test('rejects missing, wrong and oversized fields', async () => {
  for (const bad of [{ name: '' }, { message: '  ' }, { email: 'nope' }, { email: 'a@b.co, c@d.co' }, { name: 5 }, { message: 'x'.repeat(1501) }]) {
    assert.equal((await post({ ...good, ...bad })).status, 400, JSON.stringify(bad).slice(0, 60))
  }
  assert.equal((await post('not json')).status, 400)
  assert.equal((await post('null')).status, 400)
  assert.equal((await post({ ...good, extra: 'x'.repeat(13000) })).status, 413)
  assert.equal(sent.length, 0)
})

test('rejects other sites and other content types', async () => {
  assert.equal((await post(good, { origin: 'https://evil.example' })).status, 403)
  assert.equal((await post(good, { origin: 'null' })).status, 403)
  assert.equal((await post(good, { 'content-type': 'text/plain' })).status, 415)
  assert.equal(sent.length, 0)
})

test('a filled honeypot looks successful but sends nothing', async () => {
  assert.equal((await post({ ...good, website: 'spam' })).status, 200)
  assert.equal(sent.length, 0)
})

test('limits repeated messages from one address', async () => {
  for (let i = 0; i < 3; i++) assert.equal((await post(good)).status, 200)
  assert.equal((await post(good)).status, 429)
  assert.equal(sent.length, 3)
})

test('reports a provider failure and a missing key', async () => {
  status = 500
  assert.equal((await post(good)).status, 502)
  delete process.env.RESEND_API_KEY
  assert.equal((await post(good)).status, 503)
})
