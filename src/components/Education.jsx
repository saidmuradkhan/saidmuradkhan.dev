import SectionHead from './SectionHead.jsx'

export default function Education({ t }) {
  return (
    <section id="education" className="section">
      <div className="wrap">
        <SectionHead index={t.index} title={t.title} />
        <div className="edu">
          {t.items.map((e) => (
            <div key={e.where} className="edu-item" data-reveal>
              <span className="mono edu-when">
                {/now|indi/i.test(e.when) && <i className="edu-live" aria-hidden="true" />}
                {e.when}
              </span>
              <div
                className="edu-main"
                style={e.brand && { '--brand-dark': e.brand[0], '--brand-light': e.brand[1] }}
              >
                {e.logo && <img className="edu-logo" src={e.logo} alt="" width="52" height="52" loading="lazy" />}
                <div>
                  <h3>{e.what}</h3>
                  <p className="edu-where">{e.where}</p>
                </div>
              </div>
              <p className="muted">{e.note}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
