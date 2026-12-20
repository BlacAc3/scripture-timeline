import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { BookOpen } from 'lucide-react'
import { useReader } from '../lib/nav'
import { parseRef, formatRef } from '../bible/refs'
import { loadBook } from '../bible/loader'

/** A Scripture reference button: click opens the reader; hover/focus previews the text (WEB). */
export function RefChip({ r, label }: { r: string; label?: string }) {
  const { open } = useReader()
  const parsed = parseRef(r)
  const btn = useRef<HTMLButtonElement>(null)
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const token = useRef(0)

  const show = () => {
    if (!parsed || matchMedia('(hover: none)').matches) return
    const my = ++token.current
    timer.current = window.setTimeout(async () => {
      const b = await loadBook('web', parsed.book).catch(() => null)
      if (my !== token.current || !b || !btn.current) return
      const ch = b.chapters[parsed.chapter - 1] ?? []
      const v0 = parsed.verse ?? 1
      const v1 = parsed.endChapter === parsed.chapter ? Math.min(parsed.endVerse ?? v0 + 1, v0 + 2) : v0 + 2
      let text = ch.slice(v0 - 1, v1).filter(Boolean).join(' ')
      if (text.length > 280) text = text.slice(0, 277).replace(/\s\S*$/, '') + '…'
      const rect = btn.current.getBoundingClientRect()
      const half = Math.min(170, window.innerWidth / 2 - 8)
      const x = Math.min(window.innerWidth - half - 8, Math.max(half + 8, rect.left + rect.width / 2))
      setTip({ x, y: rect.top, text })
    }, 350)
  }
  const hide = () => {
    token.current++
    clearTimeout(timer.current)
    setTip(null)
  }
  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    if (!tip) return
    window.addEventListener('scroll', hide, true)
    return () => window.removeEventListener('scroll', hide, true)
  }, [tip]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!parsed) return <span className="ref ref-bad">{r}</span>
  return (
    <>
      <button
        ref={btn}
        className="ref"
        onClick={() => {
          hide()
          open(r)
        }}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={(e) => e.currentTarget.matches(':focus-visible') && show()}
        onBlur={hide}
        aria-label={`Read ${formatRef(parsed)}`}
      >
        <BookOpen size={13} aria-hidden />
        {label ?? r.replace(/-/g, '–')}
      </button>
      {tip &&
        createPortal(
          <div className="ref-tip" role="tooltip" style={{ left: tip.x, top: tip.y }}>
            <div className="ref-tip-ref">{formatRef(parsed)} · WEB</div>
            {tip.text || 'Open to read.'}
          </div>,
          document.body,
        )}
    </>
  )
}

export function RefList({ refs, label }: { refs: string[]; label?: string }) {
  if (!refs.length) return null
  return (
    <div className="refs">
      {label && <span className="refs-label">{label}</span>}
      {refs.map((r) => (
        <RefChip key={r} r={r} />
      ))}
    </div>
  )
}
