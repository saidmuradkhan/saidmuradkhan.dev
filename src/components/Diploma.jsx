import { useRef, useState } from 'react'

// A small landscape crop of the document. A click opens the whole page in a dialog,
// so a portrait diploma and a landscape certificate take the same room in the list.
export default function Diploma({ d, t }) {
  const dialog = useRef(null)
  const [open, setOpen] = useState(false)

  const show = (e) => {
    // ctrl/cmd/shift-click keeps the normal link behaviour
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    setOpen(true)
    dialog.current.showModal()
  }

  return (
    <>
      <a href={d.src} className="diploma" aria-haspopup="dialog" onClick={show}>
        <img src={d.src} width={d.w} height={d.h} alt="" loading="lazy" decoding="async" />
        <span className="mono">{d.open}</span>
      </a>
      <dialog ref={dialog} className="diploma-dialog" aria-label={d.alt} data-lenis-prevent
        onClose={() => setOpen(false)}
        onClick={(e) => { if (e.target === dialog.current) dialog.current.close() }}>
        {open && (
          <div>
            <img src={d.src} width={d.w} height={d.h} alt={d.alt} />
            <div className="diploma-bar">
              <a href={d.src} target="_blank" rel="noreferrer" className="btn">{t.full} ↗</a>
              <button type="button" className="btn btn-fill" onClick={() => dialog.current.close()}>{t.close}</button>
            </div>
          </div>
        )}
      </dialog>
    </>
  )
}
