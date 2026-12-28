import SectionHead from './SectionHead.jsx'

export default function Services({ t }) {
  return (
    <section id="services" className="section">
      <div className="wrap">
        <SectionHead index={t.index} title={t.title} sub={t.sub} />
        <dl className="offers">
          {t.items.map((s) => (
            <div key={s.name} className="offer" data-reveal>
              <dt>{s.name}</dt>
              <dd>{s.text}</dd>
            </div>
          ))}
        </dl>
        <h3 className="how-title" data-reveal>{t.how}</h3>
        <ol className="how" data-reveal>
          {t.steps.map((s) => (
            <li key={s.name}>
              <strong>{s.name}</strong>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
