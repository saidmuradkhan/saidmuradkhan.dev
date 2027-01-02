import SectionHead from './SectionHead.jsx'

const Logo = ({ src }) => <span className="logo-tile"><img src={src} alt="" loading="lazy" /></span>

export default function Work({ t }) {
  return (
    <section id="work" className="section wrap">
      <SectionHead title={t.title} />
      {t.jobs.map((job, j) => (
        <article key={job.company} className="job">
          <div className="job-head">
            <Logo src={job.logo.src} />
            <div>
              <h3>{job.company}</h3>
              <p className="job-role">{job.role}</p>
              <p>{job.period}</p>
              <p>{job.note || job.place}</p>
            </div>
          </div>
          <div>
            {job.items.map((it, i) => (
              <details key={it.name} className="fold" open={j === 0 && i === 0}>
                <summary><b>{it.name}</b> <span>{it.tag}</span></summary>
                <p>{it.date}{it.url && <>, <a href={it.url} target="_blank" rel="noreferrer" className="ulink">{it.urlLabel || it.url.replace('https://', '')}</a></>}</p>
                <ul>
                  {it.points.map((p) => <li key={p}>{p}</li>)}
                </ul>
                {it.caseStudy && <p><a href={it.caseStudy} className="ulink">{t.caseLink}</a></p>}
              </details>
            ))}
          </div>
        </article>
      ))}
      <article className="job">
        <div className="job-head">
          <Logo src={t.also.logo} />
          <div>
            <h3><a href={t.also.url} target="_blank" rel="noreferrer" className="ulink">{t.also.name}</a></h3>
            <p className="job-role">{t.also.role}</p>
            <p>{t.also.note}</p>
          </div>
        </div>
        <p className="job-across">{t.across}</p>
      </article>
    </section>
  )
}
