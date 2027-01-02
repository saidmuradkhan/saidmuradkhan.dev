import SectionHead from './SectionHead.jsx'
import { skillGroups } from '../data.js'

export default function Skills({ t }) {
  return (
    <section id="skills" className="section wrap">
        <SectionHead title={t.title} />
        <dl className="cols">
          {skillGroups.map((g) => (
            <div key={g.key}>
              <dt>{t.groups[g.key]}</dt>
              <dd>{g.items.join(', ')}</dd>
            </div>
          ))}
          <div>
            <dt>{t.langTitle}</dt>
            <dd>{t.langs.map((l) => `${l.name} (${l.level})`).join(', ')}</dd>
          </div>
        </dl>
    </section>
  )
}
