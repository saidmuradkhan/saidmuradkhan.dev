import { useEffect, useRef, useState } from 'react'
import { localePath, roles } from '../data.js'
import SectionHead from './SectionHead.jsx'

// Mini, playable seat map — a nod to the iTicket clone.
function SeatMap({ l }) {
  const taken = new Set([3, 4, 11, 12, 20, 27, 28, 35])
  const [sel, setSel] = useState(new Set([18, 19]))
  const toggle = (i) => {
    if (taken.has(i)) return
    setSel((s) => { const n = new Set(s); n.has(i) ? n.delete(i) : n.add(i); return n })
  }
  return (
    <div className="vis seatmap" role="presentation" onClick={(e) => e.stopPropagation()}>
      <div className="stage mono">{l.stage}</div>
      <div className="seats">
        {Array.from({ length: 40 }, (_, i) => (
          <button
            key={i}
            className={`seat ${taken.has(i) ? 'taken' : ''} ${sel.has(i) ? 'sel' : ''}`}
            onClick={() => toggle(i)}
            aria-label={`${l.seat} ${i + 1}`}
            data-cursor={taken.has(i) ? '✕' : sel.has(i) ? '−' : '+'}
          />
        ))}
      </div>
      <div className="seat-sum mono">
        <span>{sel.size} × 25 ₼</span>
        <strong>{sel.size * 25} ₼</strong>
      </div>
    </div>
  )
}

// Animated shipping route — a nod to the Carify clone.
function RouteMap({ l }) {
  const [price, setPrice] = useState(18000)
  const ship = Math.round(1450 + price * 0.035)
  return (
    <div className="vis route" role="presentation" onClick={(e) => e.stopPropagation()}>
      <svg viewBox="0 0 320 150" aria-hidden="true">
        <path id="rt" d="M20 110 C 90 20, 170 20, 200 70 S 280 120, 300 40" className="route-path" />
        <path d="M20 110 C 90 20, 170 20, 200 70 S 280 120, 300 40" className="route-dash" />
        <circle r="5" className="route-car">
          <animateMotion dur="5s" repeatCount="indefinite"><mpath href="#rt" /></animateMotion>
        </circle>
        <circle cx="20" cy="110" r="4" className="route-pin" />
        <circle cx="300" cy="40" r="4" className="route-pin" />
        <text x="12" y="132" className="route-label">Busan</text>
        <text x="180" y="96" className="route-label">Poti</text>
        <text x="278" y="26" className="route-label">{l.baku}</text>
      </svg>
      <label className="calc mono">
        <span>{l.car} ${price.toLocaleString('en-US')}</span>
        <input type="range" min="5000" max="60000" step="500" value={price} onChange={(e) => setPrice(+e.target.value)}
          style={{ '--fill': `${((price - 5000) / 55000) * 100}%` }} aria-label={l.car} />
        <span>≈ ${ship.toLocaleString('en-US')} {l.ship}</span>
      </label>
    </div>
  )
}

function MiniCart({ l }) {
  const items = [
    { name: 'Sony WH-1000XM5', price: 699 },
    { name: 'Apple Watch S9', price: 999 },
    { name: 'MX Master 3S', price: 249 },
  ]
  const [qty, setQty] = useState([1, 0, 2])
  const change = (i, d) => setQty((q) => q.map((v, j) => (j === i ? Math.min(5, Math.max(0, v + d)) : v)))
  const total = items.reduce((sum, it, i) => sum + it.price * qty[i], 0)
  const goal = 1500
  return (
    <div className="vis minicart" role="presentation" onClick={(e) => e.stopPropagation()}>
      <ul>
        {items.map((it, i) => (
          <li key={it.name} className={qty[i] ? '' : 'off'}>
            <span>{it.name}</span>
            <span className="qty mono">
              <button onClick={() => change(i, -1)} aria-label={`${l.less} ${it.name}`} data-cursor="−">−</button>
              <b>{qty[i]}</b>
              <button onClick={() => change(i, 1)} aria-label={`${l.more} ${it.name}`} data-cursor="+">+</button>
            </span>
            <span className="mono">{it.price * qty[i]} ₼</span>
          </li>
        ))}
      </ul>
      <div className="cart-foot mono">
        <div className="bar"><i style={{ width: `${Math.min(100, (total / goal) * 100)}%` }} /></div>
        <span>{total >= goal ? l.freeShip : `${goal - total} ₼ ${l.toFree}`}</span>
        <strong>{total} ₼</strong>
      </div>
    </div>
  )
}

function Mixer({ l }) {
  const ings = [55, 35, 75, 20, 10].map((c, i) => ({ name: l.drinks[i], c }))
  const [on, setOn] = useState(new Set([0, 1]))
  const toggle = (i) => setOn((s) => { const n = new Set(s); n.has(i) ? n.delete(i) : n.add(i); return n })
  const layers = ings.filter((_, i) => on.has(i))
  return (
    <div className="vis mixer" role="presentation" onClick={(e) => e.stopPropagation()}>
      <div className="glass" aria-hidden="true">
        {layers.map((g) => (
          <span key={g.name} style={{ height: `${100 / ings.length}%`, background: `color-mix(in srgb, var(--accent) ${g.c}%, var(--bg-3))` }} />
        ))}
      </div>
      <div className="mix-side">
        <div className="chips">
          {ings.map((g, i) => (
            <button key={g.name} className={on.has(i) ? 'on' : ''} onClick={() => toggle(i)} aria-pressed={on.has(i)} data-cursor={on.has(i) ? '−' : '+'}>
              {g.name}
            </button>
          ))}
        </div>
        <span className="mono">{on.size === ings.length ? `Mojito ✓` : `${on.size}/${ings.length} ${l.ingredients}`}</span>
      </div>
    </div>
  )
}

// A tappable phone deck — a nod to PocketDesk. Each button "sends" its action to the PC.
function Deck({ l }) {
  const keys = ['Mic', 'Play', 'Code', 'Shot', 'Copy', 'Lock'].map((k, i) => ({ k, out: l.deckOut[i] }))
  const [on, setOn] = useState(null)
  const [cpu, setCpu] = useState(23)
  const press = (i) => {
    setOn(i)
    setCpu((c) => Math.max(8, Math.min(78, c + Math.round(Math.random() * 30 - 15))))
  }
  return (
    <div className="vis deck" role="presentation" onClick={(e) => e.stopPropagation()}>
      <div className="deck-phone">
        <div className="deck-keys">
          {keys.map((b, i) => (
            <button key={b.k} className={on === i ? 'on' : ''} onClick={() => press(i)} aria-label={b.out} data-cursor="↗">
              {b.k}
            </button>
          ))}
        </div>
      </div>
      <div className="deck-pc mono">
        <p className="deck-out" aria-live="polite">{on === null ? l.deckHint : `PC ✓ ${keys[on].out}`}</p>
        <div className="deck-cpu"><span>CPU</span><div className="bar"><i style={{ width: `${cpu}%` }} /></div><b>{cpu}%</b></div>
        <p className="deck-note">{l.deckNote}</p>
      </div>
    </div>
  )
}

// Four bodies, 1–4 players — a nod to the co-op game. Bodies nobody plays become clone statues.
function Squad({ l }) {
  const bodies = [
    { w: 22, h: 112 }, { w: 42, h: 84 }, { w: 22, h: 52 }, { w: 26, h: 88 },
  ].map((b, i) => ({ ...b, ...l.bodies[i] }))
  const [players, setPlayers] = useState(2)
  const [sel, setSel] = useState(0)
  const clones = 4 - players
  return (
    <div className="vis squad" role="presentation" onClick={(e) => e.stopPropagation()}>
      <div className="squad-top mono">
        <span>{l.players}</span>
        <div className="squad-count">
          {[1, 2, 3, 4].map((n) => (
            <button key={n} className={n === players ? 'on' : ''} onClick={() => setPlayers(n)} aria-pressed={n === players} data-cursor={n}>
              {n}
            </button>
          ))}
        </div>
      </div>
      <div className="squad-row">
        {bodies.map((b, i) => (
          <button key={b.k} className={`sq-body${i < players ? '' : ' statue'}${sel === i ? ' sel' : ''}`} onClick={() => setSel(i)}
            aria-label={`${b.k}: ${b.a}`} aria-pressed={sel === i} data-cursor="?" style={{ '--w': `${b.w}px`, '--h': `${b.h}px` }}>
            <i className="head" /><i className="torso" />
            <span className="mono">{b.k}</span>
          </button>
        ))}
      </div>
      <div className="squad-foot mono" aria-live="polite">
        <span>{players} {players === 1 ? l.player : l.playersN} · {clones} {l.clones}</span>
        <p>{bodies[sel].k}: {bodies[sel].a}</p>
      </div>
    </div>
  )
}

function Terminal({ p }) {
  return (
    <div className="vis term" aria-hidden="true">
      <div className="vis-bar mono"><i /><i /><i /><span>~/{p.name}</span></div>
      {p.terminal.map((line, i) => (
        <p key={i} className={line.startsWith('$') ? 'cmd' : line.startsWith('#') ? 'note' : ''}>{line}</p>
      ))}
    </div>
  )
}

// What a tile can show: real screenshots first, then a video, then the playable miniature.
// With more than one of them, a switch appears in the corner.
function Preview({ p, t, Vis }) {
  const [n, setN] = useState(0)
  const shots = p.shots || (p.shot ? [p.shot] : [])
  const views = [
    ...shots.map((s, i) => ({
      label: shots.length > 1 ? i + 1 : t.screen,
      name: shots.length > 1 ? `${t.shotNo} ${i + 1}` : undefined,
      el: <div className="vis shot"><img src={s.src} style={s.pos && { objectPosition: s.pos }} width={s.w} height={s.h} loading="lazy" decoding="async" alt={`${p.name}: ${t.shotAlt}${shots.length > 1 ? ` ${i + 1}` : ''}`} /></div>,
    })),
    ...(Vis && (!shots.length || p.vis !== 'term') ? [{ label: t.tryIt, el: <Vis l={t.vis} p={p} /> }] : []),
    // The video only downloads after its button is pressed.
    ...(p.video ? [{ label: `▶ ${t.video}`, name: `${p.name}: ${t.videoOf}`, video: true, el: <div className="vis shot"><video src={p.video} controls autoPlay muted playsInline aria-label={`${p.name}: ${t.videoOf}`} /></div> }] : []),
  ]
  return (
    <>
      {views[n].el}
      {views.length > 1 && (
        <div className={`shot-switch${views[n].video ? ' on-video' : ''}`}>
          {views.map((v, i) => (
            <button key={v.label} type="button" aria-pressed={i === n} aria-label={v.name} data-video={v.video ? p.id : undefined} onClick={() => setN(i)}>{v.label}</button>
          ))}
        </div>
      )}
    </>
  )
}

const visuals = { seatmap: SeatMap, route: RouteMap, cart: MiniCart, mixer: Mixer, term: Terminal, deck: Deck, squad: Squad }

const pad = (n) => String(n).padStart(2, '0')

// The first project spans the row with its visual beside the text; the others put it above.
function Tile({ p, i, t, lang, now }) {
  const ref = useRef(null)
  const size = now || i === 0 ? 'wide' : 'tall'
  const Vis = visuals[p.vis]

  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect()
    ref.current.style.setProperty('--mx', `${e.clientX - r.left}px`)
    ref.current.style.setProperty('--my', `${e.clientY - r.top}px`)
  }

  return (
    <article ref={ref} className={`tile tile-${size}${now ? ' tile-now' : ''}`} data-project={p.id || p.name} onPointerMove={onMove} data-reveal>
      {(Vis || p.shot || p.shots) && <div className="tile-vis"><Preview p={p} t={t} Vis={Vis} /></div>}
      <div className="tile-body">
        <div className="tile-meta mono">
          <span>{now ? p.label : pad(i + 1)} / {p.kind}</span>
          {(p.live || p.site || p.store) && <span className="tile-live"><i className="live-dot" /> {t.liveTag}</span>}
          {p.status && <span className="tile-live"><i className="live-dot pulse" /> {p.status}</span>}
        </div>
        <h3>{p.name}{p.clone && <span className="clone"> {t.clone}</span>}{p.wip && <span className="clone wip"> in progress</span>}</h3>
        <div className="features">
          {p.features.map((f) => <span key={f}>{f}</span>)}
        </div>
        <p className="tile-desc">{p.desc}</p>
        <div className="tile-stack mono">{p.stack.join(' · ')}</div>
        <div className="tile-foot">
          <div className="pcard-actions">
            {p.download && (
              <a href={p.download} className="btn btn-fill" data-cursor="↓">
                {t.download} <span aria-hidden="true">↓</span>
              </a>
            )}
            {p.live && (
              <a href={p.live} target="_blank" rel="noreferrer" className="btn btn-fill" data-cursor="↗"
                title={p.preview ? t.previewNote : undefined}>
                {t.live} <span aria-hidden="true">↗</span>
              </a>
            )}
            {(p.site || p.store) && (
              <a href={p.site || p.store} target="_blank" rel="noreferrer" className={`btn${p.page ? '' : ' btn-fill'}`} data-cursor="↗">
                {p.site ? t.site : t.store} <span aria-hidden="true">↗</span>
              </a>
            )}
            {p.page && <a href={localePath(lang, p.page)} className="btn btn-fill">{t.page} <span aria-hidden="true">→</span></a>}
            {p.url && (
              <a href={p.url} target="_blank" rel="noreferrer" className={`btn${p.live || p.download ? '' : ' btn-fill'}`} data-cursor="↗">
                {t.view} <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
          {p.preview && <span className="pcard-note mono">{t.previewNote}</span>}
          {p.downloadNote && <span className="pcard-note mono">{p.downloadNote}</span>}
          {p.note && <span className="pcard-note mono">{p.note}</span>}
        </div>
      </div>
    </article>
  )
}

export default function Projects({ t, lang, role }) {
  const [all, setAll] = useState(false)
  const more = useRef(null)
  const closed = useRef(false)
  const featured = roles[role].map((id) => t.items.find((p) => p.id === id))
  const rest = t.items.filter((p) => !featured.includes(p))

  // Closing the list shortens the page by several screens: bring its button back into view.
  useEffect(() => {
    if (closed.current) more.current.scrollIntoView({ block: 'center', behavior: 'instant' })
    closed.current = false
  }, [all])
  const toggle = () => { closed.current = all; setAll(!all) }

  return (
    <section id="projects" className="section">
      <div className="wrap">
        <SectionHead index={t.index} title={t.title} sub={t.sub} />
        <div className="bento">
          {featured.map((p, i) => <Tile key={p.id} p={p} i={i} t={t} lang={lang} />)}
        </div>
        {/* Always in the HTML, so search engines still see every project. */}
        <div className="bento bento-rest" id="more-projects" hidden={!all}>
          {rest.map((p, i) => <Tile key={p.id} p={p} i={featured.length + i} t={t} lang={lang} />)}
          {t.now && <Tile p={t.now} t={t} lang={lang} now />}
        </div>
        <div className="bento-more" ref={more}>
          <button type="button" className="btn" aria-expanded={all} aria-controls="more-projects" onClick={toggle}>
            {all ? t.fewer : `${t.all} (${t.items.length + (t.now ? 1 : 0)})`} <span aria-hidden="true">{all ? '↑' : '↓'}</span>
          </button>
        </div>
      </div>
    </section>
  )
}
