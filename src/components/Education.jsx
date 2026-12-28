import SectionHead from './SectionHead.jsx'

// One programme split into its parts: a finished part shows its diploma beside it.
function Tracks({ items }) {
  return (
    <ul className="tracks">
      {items.map((k) => (
        <li key={k.name} className="track">
          <div>
            <h4>{k.name}</h4>
            <p className="mono track-when">{k.live && <i className="edu-live" aria-hidden="true" />}{k.when}</p>
            <p className="muted">{k.note}</p>
          </div>
          {k.diploma && (
            <a href={k.diploma.src} target="_blank" rel="noreferrer" className="diploma" data-cursor="↗">
              <img src={k.diploma.src} width={k.diploma.w} height={k.diploma.h} alt={k.diploma.alt} loading="lazy" decoding="async" />
              <span className="mono">{k.diploma.open} ↗</span>
            </a>
          )}
        </li>
      ))}
    </ul>
  )
}

export default function Education({ t }) {
  return (
    <section id="education" className="section">
      <div className="wrap">
        <SectionHead index={t.index} title={t.title} />
        <div className="edu">
          {t.items.map((e) => (
            <div key={e.where} className={`edu-item${e.tracks ? ' has-tracks' : ''}`} data-reveal>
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
              {e.tracks && <Tracks items={e.tracks} />}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
