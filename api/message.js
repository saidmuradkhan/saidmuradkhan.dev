// POST /api/message: emails the contact form to the site owner through Resend.
// Needs RESEND_API_KEY in the Vercel project settings. Nothing is stored or logged except the failure reason.
const TO = process.env.CONTACT_TO || 'saidmuradkhan414@gmail.com'
const FROM = process.env.CONTACT_FROM || 'Portfolio <onboarding@resend.dev>'
const LIMITS = { name: 80, email: 200, message: 1500 }
const EMAIL = /^[^\s@<>,;:"()]+@[^\s@<>,;:"()]+\.[^\s@<>,;:"()]{2,}$/

// Best effort: each server instance counts on its own. Resend's daily quota is the hard limit.
const WINDOW = 10 * 60 * 1000
const MAX_PER_WINDOW = 3
const hits = new Map()
function tooMany(ip, now = Date.now()) {
  for (const [key, times] of hits) if (now - times.at(-1) > WINDOW) hits.delete(key)
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW)
  if (recent.length >= MAX_PER_WINDOW) return true
  hits.set(ip, [...recent, now])
  return false
}

const reply = (status, body) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

export async function POST(request) {
  const key = process.env.RESEND_API_KEY
  if (!key) return reply(503, { error: 'not_configured' })

  // Only the site's own pages may post here.
  let from
  try { from = new URL(request.headers.get('origin')).host } catch { /* missing or malformed */ }
  if (!from || from !== request.headers.get('host')) return reply(403, { error: 'forbidden' })
  if (!request.headers.get('content-type')?.startsWith('application/json')) return reply(415, { error: 'json_only' })

  let data
  try {
    const raw = await request.text()
    if (raw.length > 12000) return reply(413, { error: 'too_large' })
    data = JSON.parse(raw)
  } catch { return reply(400, { error: 'invalid' }) }

  // `website` is hidden from people; bots fill it in. Answer as if it worked.
  if (data?.website) return reply(200, { ok: true })

  const field = (k) => (typeof data?.[k] === 'string' ? data[k].trim() : '')
  const name = field('name').replace(/[\p{Cc}\s]+/gu, ' ')
  const email = field('email')
  const message = field('message')
  if (!name || !message || !EMAIL.test(email)
    || name.length > LIMITS.name || email.length > LIMITS.email || message.length > LIMITS.message) return reply(400, { error: 'invalid' })

  const ip = request.headers.get('x-real-ip') || 'unknown'
  if (tooMany(ip)) return reply(429, { error: 'too_many' })

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: FROM, to: [TO], reply_to: email, subject: `Portfolio: ${name}`, text: `${message}\n\n${name}\n${email}` }),
      signal: AbortSignal.timeout(8000),
    })
    if (res.ok) return reply(200, { ok: true })
    console.error(`Resend answered ${res.status}`)
  } catch (e) {
    console.error(`Resend request failed: ${e.name}`)
  }
  return reply(502, { error: 'send_failed' })
}
