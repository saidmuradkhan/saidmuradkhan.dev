import SectionHead from './SectionHead.jsx'
import Diploma from './Diploma.jsx'

export default function Education({ t }) {
  return (
    <section id="education" className="section wrap">
      <SectionHead title={t.title} />
      <div className="edu">
        {t.items.map((e) => (
          <article key={e.where}>
            <span className="logo-tile"><img src={e.logo} alt="" loading="lazy" /></span>
            <div>
              <h3>{e.what}</h3>
              <p>{e.where}</p>
              <p>{e.when}</p>
              <p>{e.note}</p>
              {e.diploma && <Diploma d={e.diploma} t={t} />}
              {/* One programme split into its parts: a finished part has its diploma. */}
              {e.tracks?.map((k) => (
                <div key={k.name} className="track">
                  <h4>{k.name}</h4>
                  <p>{k.when}. {k.note}</p>
                  {k.diploma && <Diploma d={k.diploma} t={t} />}
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
