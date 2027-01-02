import SectionHead from './SectionHead.jsx'

export default function Services({ t }) {
  return (
    <section id="services" className="section band">
      <div className="wrap">
        <SectionHead title={t.title} sub={t.sub} />
        <dl className="offers">
          {t.items.map((s) => <div key={s.name}><dt>{s.name}</dt><dd>{s.text}</dd></div>)}
        </dl>
        <h3 className="how-title">{t.how}</h3>
        <ol className="how">
          {t.steps.map((s) => <li key={s.name}><strong>{s.name}</strong><p>{s.text}</p></li>)}
        </ol>
      </div>
    </section>
  )
}
