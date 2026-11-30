'use client'

import {useEffect, useId, useRef, useState, type MouseEvent, type ReactNode} from 'react'
import {Expand, Scan, X, ZoomIn} from 'lucide-react'
import './drawing-viewer.css'

type DrawingLinkProps = {
  src: string
  alt: string
  label: string
  title: string
  lang: 'en' | 'ar'
  children?: ReactNode
}

const controls = {
  en: {open: 'Enlarge', zoom: 'Zoom in', fit: 'Fit drawing', close: 'Close'},
  ar: {open: 'تكبير', zoom: 'تكبير الرسم', fit: 'عرض الرسم كاملًا', close: 'إغلاق'},
}

export default function DrawingLink({src, alt, label, title, lang, children}: DrawingLinkProps) {
  const [open, setOpen] = useState(false)
  const [zoomed, setZoomed] = useState(false)
  const trigger = useRef<HTMLAnchorElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const headingId = useId()
  const words = controls[lang]

  useEffect(() => {
    if (open && dialog.current && !dialog.current.open) dialog.current.showModal()
  }, [open])

  function show(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
    if (typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return
    event.preventDefault()
    setOpen(true)
  }

  function finish() {
    setOpen(false)
    setZoomed(false)
    trigger.current?.focus({preventScroll: true})
  }

  function toggleZoom() {
    setZoomed(!zoomed)
    viewport.current?.scrollTo({top: 0, left: 0})
  }

  return <>
    <a className="gm-drawing-link" ref={trigger} href={src} onClick={show}
      aria-haspopup="dialog" aria-label={label + ' · ' + title} title={label}>
      {children ?? <img src={src} width="620" height="370" alt={alt}/>}
      <span className="gm-enlarge"><Expand size={15} aria-hidden="true"/>{words.open}</span>
    </a>
    {open && <dialog ref={dialog} className="gm-viewer" aria-labelledby={headingId}
      lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'} onClose={finish}>
      <div className="gm-viewer-sheet">
        <div className="gm-viewer-bar">
          <h2 id={headingId}>{title}</h2>
          <div className="gm-viewer-tools">
            <button type="button" onClick={toggleZoom}>
              {zoomed ? <Scan size={17} aria-hidden="true"/> : <ZoomIn size={17} aria-hidden="true"/>}
              {zoomed ? words.fit : words.zoom}
            </button>
            <button className="gm-viewer-close" type="button" autoFocus onClick={() => dialog.current?.close()}>
              <X size={18} aria-hidden="true"/>{words.close}
            </button>
          </div>
        </div>
        <div ref={viewport} className="gm-viewer-viewport" data-zoomed={zoomed}
          role="region" aria-label={title} tabIndex={0}>
          <img src={src} alt={alt} width="620" height="370"/>
        </div>
      </div>
    </dialog>}
  </>
}
