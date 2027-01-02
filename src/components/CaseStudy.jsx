import { useEffect, useMemo, useRef, useState } from 'react'
import { content as t, links } from '../data.js'
import { useNoSelect, useTheme } from '../hooks.jsx'
import { ThemeButton } from './Header.jsx'

const QTY = [24, 6, 0, 11, 3, 18]
const statusOf = (n) => (n === 0 ? 'out' : n < 10 ? 'low' : 'inStock')

// A working sketch of the v2 pattern (search + collapsible filters + modal) on sample data.
function PatternDemo({ t }) {
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState('all')
  const [open, setOpen] = useState(true)
  const [picked, setPicked] = useState(null)
  const dialog = useRef(null)
  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return t.rows
      .map((name, i) => ({ name, qty: QTY[i], status: statusOf(QTY[i]) }))
      .filter((r) => (filter === 'all' || r.status === filter) && r.name.toLowerCase().includes(needle))
  }, [q, filter, t])

  useEffect(() => { if (picked) dialog.current?.showModal() }, [picked])

  return (
    <div className="demo">
      <div className="demo-bar">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.search} aria-label={t.search} />
        <button type="button" className="btn" aria-expanded={open} aria-controls="demo-filters" onClick={() => setOpen(!open)}>{t.filters}</button>
      </div>
      <div id="demo-filters" className="filters demo-filters" hidden={!open}>
        {['all', 'inStock', 'low', 'out'].map((k) => (
          <button key={k} type="button" className={filter === k ? 'on' : ''} aria-pressed={filter === k} onClick={() => setFilter(k)}>{t[k]}</button>
        ))}
      </div>
      <div className="demo-rows">
        {rows.map((r) => (
          <button key={r.name} type="button" className="demo-row" onClick={() => setPicked(r)} aria-haspopup="dialog">
            <span>{r.name}</span>
            <span className="demo-qty">{r.qty}</span>
            <span className={`demo-status is-${r.status}`}>{t[r.status]}</span>
          </button>
        ))}
        {!rows.length && (
          <p className="demo-empty">{t.empty} <button type="button" className="ulink" onClick={() => { setQ(''); setFilter('all') }}>{t.reset}</button></p>
        )}
      </div>
      <p className="demo-count" role="status">{rows.length} / {t.rows.length} {t.shown}</p>
      <dialog ref={dialog} className="demo-dialog" aria-labelledby="demo-dialog-title" onClose={() => setPicked(null)}
        onClick={(e) => { if (e.target === dialog.current) dialog.current.close() }}>
        {picked && (
          <div>
            <h3 id="demo-dialog-title">{picked.name}</h3>
            <dl>
              <dt>{t.qty}</dt><dd>{picked.qty}</dd>
              <dt>{t.status}</dt><dd>{t[picked.status]}</dd>
            </dl>
            <button type="button" className="btn btn-fill" onClick={() => dialog.current.close()}>{t.close}</button>
          </div>
        )}
      </dialog>
    </div>
  )
}

const Part = ({ title, children }) => (
  <section className="case-part">
    <h2>{title}</h2>
    <div>{children}</div>
  </section>
)

// Which part of the home page the back link returns to.
const PLACES = { specTaxi: 'work', jobtrack: 'projects' }

export default function CaseStudy({ page = 'specTaxi' }) {
  const c = t[page]
  const [theme, setTheme] = useTheme()
  useNoSelect()

  return (
    <>
      <a href="#main" className="skip-link">{t.skip}</a>
      <header className="topbar">
        <div className="wrap">
          <a href="/" className="logo">{t.name.first} {t.name.last}</a>
          <ThemeButton label={t.theme} theme={theme} setTheme={setTheme} />
        </div>
      </header>
      <main id="main" tabIndex={-1} className="wrap case">
        <a href={`/#${PLACES[page]}`} className="ulink case-back">{c.back}</a>
        <h1>{c.title}</h1>
        <p className="case-lead">{c.lead}</p>
        <dl className="case-facts">
          {c.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
        {c.parts.map((p) => <Part key={p.title} title={p.title}>{p.text.map((x) => <p key={x}>{x}</p>)}</Part>)}
        <Part title={c.changesTitle}>
          <dl className="case-changes">
            {c.changes.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
        </Part>
        {c.video && (
          <section className="case-demo">
            <div>
              <h2>{c.video.title}</h2>
              <p>{c.video.text}</p>
              <p className="case-links">
                {c.links.map(([label, href]) => <a key={href} href={href} target="_blank" rel="noreferrer" className="ulink">{label}</a>)}
              </p>
            </div>
            <video className="case-video" src={c.video.src} poster={c.video.poster} width="1280" height="800" controls muted playsInline preload="none" aria-label={`${c.title}: ${c.video.title}`} />
          </section>
        )}
        {c.demo && (
          <section className="case-demo">
            <div>
              <h2>{c.demoTitle}</h2>
              <p>{c.demoText}</p>
            </div>
            <PatternDemo t={c.demo} />
          </section>
        )}
        {c.after.map((p) => <Part key={p.title} title={p.title}>{p.text.map((x) => <p key={x}>{x}</p>)}</Part>)}
      </main>
      <footer className="case-foot">
        <div className="wrap">
          <h2>{c.cta}</h2>
          <a href="/#contact" className="btn btn-fill">{c.ctaButton}</a>
          <a href={`mailto:${links.email}`} className="ulink">{links.email}</a>
        </div>
      </footer>
    </>
  )
}
