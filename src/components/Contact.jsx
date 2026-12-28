import { useEffect, useRef, useState } from 'react'
import { links, cvs } from '../data.js'

function BakuClock() {
  const fmt = () => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Baku', hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date())
  const [time, setTime] = useState(fmt)
  useEffect(() => { const id = setInterval(() => setTime(fmt()), 1000); return () => clearInterval(id) }, [])
  return <span>{time}</span>
}

// There is no mail server behind the site: the form prepares the email and the visitor's own app sends it.
function MessageForm({ t }) {
  const f = t.form
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState({})
  const [opened, setOpened] = useState(false)
  const [copied, setCopied] = useState(null)
  const nameRef = useRef(null)
  const messageRef = useRef(null)
  const body = `${message.trim()}\n\n${name.trim()}`

  const submit = (e) => {
    e.preventDefault()
    const err = { name: !name.trim() && f.needName, message: !message.trim() && f.needMessage }
    setErrors(err)
    if (err.name) { nameRef.current.focus(); return }
    if (err.message) { messageRef.current.focus(); return }
    setOpened(true)
    setCopied(null)
    window.location.href = `mailto:${links.email}?subject=${encodeURIComponent(`${f.subject} ${name.trim()}`)}&body=${encodeURIComponent(body.replace(/\r?\n/g, '\r\n'))}`
  }
  const copyMessage = async () => {
    try { await navigator.clipboard.writeText(body); setCopied(t.copied) } catch { setCopied(t.copyFailed) }
  }

  return (
    <form className="msg-form" onSubmit={submit} noValidate data-reveal>
      <h3>{f.title}</h3>
      <div className="field">
        <label htmlFor="msg-name">{f.name}</label>
        <input id="msg-name" ref={nameRef} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80}
          aria-invalid={!!errors.name} aria-describedby={errors.name ? 'msg-name-err' : undefined} />
        {errors.name && <p className="field-err" id="msg-name-err">{errors.name}</p>}
      </div>
      <div className="field">
        <label htmlFor="msg-text">{f.message}</label>
        <textarea id="msg-text" ref={messageRef} rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={f.placeholder} maxLength={1500}
          aria-invalid={!!errors.message} aria-describedby={errors.message ? 'msg-text-err' : undefined} />
        {errors.message && <p className="field-err" id="msg-text-err">{errors.message}</p>}
      </div>
      <div className="msg-actions">
        <button className="btn btn-fill">{f.submit}</button>
        {opened && <button type="button" className="btn" onClick={copyMessage}>{copied || f.copyMsg}</button>}
      </div>
      <p className="msg-hint" role="status">{opened ? f.opened : f.hint}</p>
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
