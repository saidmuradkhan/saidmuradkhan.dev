import SectionHead from './SectionHead.jsx'

export default function About({ t }) {
  return (
    <section id="about" className="section wrap">
      <SectionHead title={t.title} />
      <div className="about">
        <p className="about-big">{t.big}</p>
        <div>
          <p>{t.p1}</p>
          <p>{t.p2}</p>
        </div>
      </div>
      <dl className="stats">
        {t.stats.map((s) => <div key={s.label}><dd>{s.n.toLocaleString('en')}{s.s}</dd><dt>{s.label}</dt></div>)}
      </dl>
    </section>
  )
}
