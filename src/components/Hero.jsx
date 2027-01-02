import CvMenu from './CvMenu.jsx'

export default function Hero({ t, name, go, role }) {
  const jump = (id) => ({ href: `#${id}`, onClick: (e) => { e.preventDefault(); go(id) } })
  return (
    <section id="top" className="hero wrap">
      <div>
        <h1><span>{name.first}</span> <span>{name.last}</span></h1>
        <p className="hero-role">{t.role[role]}</p>
        <p className="hero-lead">{t.lead}</p>
        <div className="hero-actions">
          <CvMenu t={t} role={role} />
          <a className="btn" {...jump('projects')}>{t.ctaWork}</a>
        </div>
        <p className="hero-idea"><a className="ulink" {...jump('contact')}>{t.idea}</a></p>
      </div>
      <div className="portrait">
        <img src="/said-portrait.webp" alt={`${name.first} ${name.last} (${name.az}), ${t.place}`} width="720" height="941" fetchPriority="high" />
      </div>
    </section>
  )
}
