import { useState } from 'react'
import SectionHead from './SectionHead.jsx'
import { localePath } from '../data.js'

export default function Work({ t, lang }) {
  // Opens the first project of the current (first) job; keys are "job-item".
  const [open, setOpen] = useState('0-0')
  let n = 0

  return (
    <section id="work" className="section">
      <div className="wrap">
        <SectionHead index={t.index} title={t.title} />
        <div className="work-grid">
          <div className="work-side">
          {t.jobs.map((job, j) => (
            <aside key={job.company} className={`work-company${j ? ' work-company-sm' : ''}${job.note ? ' work-company-note' : ''}`} data-reveal>
              {job.logo
                ? <div className="company-badge has-logo"><img src={job.logo.src} alt="" width={job.logo.w} height={job.logo.h} /></div>
                : <div className="company-badge">{job.badge}</div>}
              <div className="company-info">
                <h3>{job.company}</h3>
                <p className="role">{job.role}</p>
                {job.note ? <p className="muted">{job.note}</p> : <>
                  <p className="mono muted">{job.period}{job.type && ` · ${job.type}`}</p>
                  <p className="mono muted">{job.place}</p>
                </>}
                {!j && <span className="now-pill mono"><i /> {t.now}</span>}
              </div>
            </aside>
          ))}
          <a href={t.also.url} target="_blank" rel="noreferrer" className="work-also" data-reveal>
            <span className="mono muted">{t.also.label}</span>
            <span className="also-row">
              <img className="also-badge" src={t.also.logo} alt="" width="40" height="40" />
              <span>
                <strong>{t.also.name}</strong>
                <span className="also-role">{t.also.role} · {t.also.note}</span>
              </span>
              <span className="arr" aria-hidden="true">↗</span>
            </span>
          </a>
          </div>
          <div className="work-list">
            {t.jobs.map((job, j) => (
              <div key={job.company} className="work-group">
                <p className="work-group-head mono" data-reveal>
                  <span>{job.company}</span>
                  <span className="muted">{job.role}{job.type ? ` · ${job.type}` : ''}</span>
                </p>
                {job.items.map((it, i) => {
                  const key = `${j}-${i}`
                  const num = ++n
                  return (
                    <article key={it.name} className={`work-item ${open === key ? 'open' : ''}`} data-reveal>
                      <button className="work-row" onClick={() => setOpen(open === key ? null : key)} aria-expanded={open === key}>
                        <span className="mono num">{String(num).padStart(2, '0')}</span>
                        <span className="work-name">{it.name}</span>
                        <span className="work-tag">{it.tag}</span>
                        <span className="plus" aria-hidden="true">
                          <svg viewBox="0 0 12 12" width="12" height="12">
                            <line x1="1" y1="6" x2="11" y2="6" />
                            <line className="v" x1="6" y1="1" x2="6" y2="11" />
                          </svg>
                        </span>
                      </button>
                      <div className="work-body">
                        <div>
                          <p className="mono muted date">{it.date}
                            {it.url && <> · <a href={it.url} target="_blank" rel="noreferrer" className="ulink">{it.urlLabel || it.url.replace('https://', '')} ↗</a></>}
                          </p>
                          <ul>
                            {it.points.map((p) => <li key={p}>{p}</li>)}
                          </ul>
                          {it.caseStudy && <a href={localePath(lang, it.caseStudy)} className="btn work-case">{t.caseLink} <span aria-hidden="true">→</span></a>}
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            ))}
            <p className="work-across" data-reveal>{t.across}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
