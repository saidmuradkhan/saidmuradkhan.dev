import { useEffect, useRef, useState } from 'react'
import { links, cvs } from '../data.js'

function BakuClock() {
  const fmt = () => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Baku', hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date())
  const [time, setTime] = useState(fmt)
  useEffect(() => { const id = setInterval(() => setTime(fmt()), 1000); return () => clearInterval(id) }, [])
  return <span>{time}</span>
}

/* global __SEND_FORM__ */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

// With an email key in Vercel the form posts to api/message.js. Without one, or when sending fails,
// it prepares the email and the visitor's own app sends it.
function MessageForm({ t }) {
  const f = t.form
  const direct = __SEND_FORM__
  const [values, setValues] = useState({ name: '', email: '', message: '', website: '' })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | sent | failed | tooMany | opened
  const [copied, setCopied] = useState(null)
  const form = useRef(null)
  // the confirmation is a notice, not a state to stay in: it gives way to the normal hint
  useEffect(() => {
    if (status !== 'sent') return
    const id = setTimeout(() => setStatus('idle'), 6000)
    return () => clearTimeout(id)
  }, [status])
  const body = `${values.message.trim()}\n\n${values.name.trim()}`

  const openMail = () => {
    setStatus('opened')
    setCopied(null)
    window.location.href = `mailto:${links.email}?subject=${encodeURIComponent(`${f.subject} ${values.name.trim()}`)}&body=${encodeURIComponent(body.replace(/\r?\n/g, '\r\n'))}`
  }

  const submit = async (e) => {
    e.preventDefault()
    if (status === 'sending') return
    const err = {}
    if (!values.name.trim()) err.name = f.needName
    if (direct && !EMAIL.test(values.email.trim())) err.email = f.needEmail
    if (!values.message.trim()) err.message = f.needMessage
    setErrors(err)
    const [first] = Object.keys(err)
    if (first) { form.current.elements[first].focus(); return }
    if (!direct) { openMail(); return }
    setStatus('sending')
    try {
      const res = await fetch('/api/message', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) })
      if (res.ok) {
        setValues({ name: '', email: '', message: '', website: '' })
        setStatus('sent')
      } else setStatus(res.status === 429 ? 'tooMany' : 'failed')
    } catch { setStatus('failed') }
  }
  const copyMessage = async () => {
    try { await navigator.clipboard.writeText(body); setCopied(t.copied) } catch { setCopied(t.copyFailed) }
  }

  const field = (key, Tag, props) => (
    <div className="field">
      <label htmlFor={`msg-${key}`}>{f[key]}</label>
      <Tag id={`msg-${key}`} name={key} value={values[key]} onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))}
        aria-invalid={!!errors[key]} aria-describedby={errors[key] ? `msg-${key}-err` : undefined} {...props} />
      {errors[key] && <p className="field-err" id={`msg-${key}-err`}>{errors[key]}</p>}
    </div>
  )
  const problem = status === 'failed' || status === 'tooMany'

  return (
    <form className="msg-form" ref={form} onSubmit={submit} noValidate data-reveal>
      <h3>{f.title}</h3>
      {field('name', 'input', { autoComplete: 'name', maxLength: 80 })}
      {direct && field('email', 'input', { type: 'email', autoComplete: 'email', maxLength: 200 })}
      {field('message', 'textarea', { rows: 4, placeholder: f.placeholder, maxLength: 1500 })}
      {direct && (
        <div className="msg-trap" aria-hidden="true">
          <input name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={(e) => setValues((v) => ({ ...v, website: e.target.value }))} />
        </div>
      )}
      <div className="msg-actions">
        <button className="btn btn-fill" aria-disabled={status === 'sending'}>{direct ? (status === 'sending' ? f.sending : f.send) : f.submit}</button>
        {problem && <button type="button" className="btn" onClick={openMail}>{f.submit}</button>}
        {status === 'opened' && <button type="button" className="btn" onClick={copyMessage}>{copied || f.copyMsg}</button>}
      </div>
      <p className={`msg-hint${problem ? ' is-err' : status === 'sent' ? ' is-ok' : ''}`} role="status">
        {{ sent: f.sent, failed: f.failed, tooMany: f.tooMany, opened: f.opened }[status] || (direct ? f.sendHint : f.hint)}
      </p>
    </form>
  )
}

export default function Contact({ t, name, go }) {
  const [copied, setCopied] = useState(null) // null | 'ok' | 'fail'
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  const copy = async () => {
    let ok = true
    try { await navigator.clipboard.writeText(links.email) } catch { ok = false }
    setCopied(ok ? 'ok' : 'fail')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(null), ok ? 1800 : 4000)
  }

  const socials = [
    ['WhatsApp', links.whatsapp, links.whatsappUser],
    ['GitHub', links.github, 'saidmuradkhan'],
    ['GitLab', links.gitlab, 'saidmuradkhan414'],
    ['LinkedIn', links.linkedin, 'Said Muradkhan'],
    ['CV', links.cv, 'Full-Stack PDF ↓'],
  ]

  return (
    <footer id="contact" className="contact">
      <div className="wrap">
        <p className="mono sec-index" data-reveal>({t.index}) — {t.kicker}</p>
        <h2 className="contact-title" data-reveal>
          {/* the space keeps the text "Let's build something." for screen readers and snippets; flex drops it visually */}
          <span>{t.title1}</span>{' '}
          <span className="accent-text">{t.title2}</span>
        </h2>
        <p className="contact-text" data-reveal>{t.text}</p>

        <div className="mail-row" data-reveal>
          <a href={`mailto:${links.email}`} className="mail" data-cursor="✉">{links.email}</a>
          <button className="btn" onClick={copy} aria-live="polite" data-magnetic>{copied === 'ok' ? t.copied : copied === 'fail' ? `${t.copyFailed} — ${links.email}` : t.copy}</button>
        </div>

        <MessageForm t={t} />

        <div className="socials" data-reveal>
          {socials.map(([name, href, handle]) => (
            <a key={name} href={href} target={name === 'CV' ? undefined : '_blank'} rel="noreferrer" download={name === 'CV' ? '' : undefined} className={`social ${name === 'WhatsApp' ? 'is-whatsapp' : name === 'LinkedIn' ? 'is-linkedin' : name === 'GitHub' ? 'is-github' : name === 'GitLab' ? 'is-gitlab' : ''}`}>
              <span className="mono" lang="en">{name}</span>
              <strong>{handle}</strong>
              <span className="arr" aria-hidden="true">↗</span>
            </a>
          ))}
        </div>

        <p className="wa-hint" data-reveal>{t.waHint} <strong>{links.whatsappUser}</strong></p>

        <p className="cv-other mono" data-reveal>
          <span>{t.cvOther}:</span>
          {cvs.slice(1).map((cv) => <a key={cv.key} href={cv.file} download>{cv.label} ↓</a>)}
        </p>

        <div className="foot mono">
          <span>© {new Date().getFullYear()} {name.first} {name.last} <span lang="az">· {name.az}</span></span>
          <span>{t.local}: <BakuClock /></span>
          <span className="hide-sm">{t.built}</span>
          <button onClick={() => go('top')} className="to-top">{t.top} ↑</button>
        </div>
      </div>
    </footer>
  )
}
