import { useCallback, useEffect, useMemo, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { eras } from '../data/eras'
import { books } from '../data/books'
import { writings } from '../data/writings'
import { eraSpan, yearToX, xToYear, eraAt, fmtYear, mid, fmtRange } from '../lib/years'
import { bookDate, bookEra } from '../lib/data'
import { usePrefs, useUI } from '../store'
import { useGoEra } from '../lib/nav'

/**
 * The single primary control. Drag the playhead (or click, or use ←/→) to move through time.
 * Era bands are colour-coded; ticks above mark Bible books (gold = OT, red = NT) and diamonds mark other writings.
 */
export function TimelineDock() {
  const loc = useLocation()
  const navigate = useNavigate()
  const goEra = useGoEra()
  const dating = usePrefs((s) => s.dating)
  const year = useUI((s) => s.year)
  const setYear = useUI((s) => s.setYear)
  const track = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)

  const eraId = loc.pathname.startsWith('/era/') ? loc.pathname.split('/')[2] : null
  const current = eras.find((e) => e.id === eraId) ?? null
  const idx = current ? eras.indexOf(current) : -1

  const marks = useMemo(
    () => [
      ...books.map((b) => ({ key: b.id, label: `${b.name} · ${fmtRange(bookDate(b, dating), true)}`, x: yearToX(mid(bookDate(b, dating))), kind: b.testament, era: bookEra(b, dating), focus: `book:${b.id}` })),
      ...writings.map((w) => ({ key: w.id, label: `${w.title} · ${fmtRange(w.date, true)}`, x: yearToX(mid(w.date)), kind: 'W', era: w.era, focus: `writing:${w.id}` })),
    ],
    [dating],
  )

  const toYear = useCallback(
    (clientX: number) => {
      const r = track.current!.getBoundingClientRect()
      return xToYear((clientX - r.left) / r.width)
    },
    [],
  )

  const commit = useCallback(
    (y: number, replace: boolean) => {
      setYear(y, 'dock')
      const e = eraAt(y)
      if (e.id !== eraId || !loc.pathname.startsWith('/era/')) {
        const p = new URLSearchParams(loc.search)
        p.delete('focus')
        const qs = p.toString()
        navigate(`/era/${e.id}${qs ? '?' + qs : ''}`, { replace })
      }
    },
    [eraId, loc.pathname, loc.search, navigate, setYear],
  )

  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('.tl-mark')) return
    dragging.current = true
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    commit(toYear(e.clientX), false)
  }
  const onPointerMove = (e: React.PointerEvent) => {
    if (dragging.current) commit(toYear(e.clientX), true)
  }
  const onPointerUp = () => (dragging.current = false)

  // keyboard: ←/→ step eras (Shift = step 10 years within era)
  const onKey = (e: React.KeyboardEvent) => {
    const y = year ?? mid(eras[Math.max(0, idx)].range)
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      const dir = e.key === 'ArrowRight' ? 1 : -1
      if (e.shiftKey) commit(Math.min(eras.at(-1)!.range.to - 1, Math.max(eras[0].range.from, y + dir * 10)), true)
      else {
        const n = eras[Math.min(eras.length - 1, Math.max(0, idx + dir))]
        setYear(mid(n.range))
        goEra(n.id, undefined, { keepReader: true })
      }
    } else if (e.key === 'Home') goEra(eras[0].id)
    else if (e.key === 'End') goEra(eras.at(-1)!.id)
  }

  // global ←/→ when focus isn't in a text field
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.closest('input, textarea, select, [contenteditable], [role="dialog"], [role="tablist"], [role="slider"], .reader') || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const n = eras[Math.min(eras.length - 1, Math.max(0, idx + (e.key === 'ArrowRight' ? 1 : -1)))]
        if (n && idx >= 0) {
          setYear(mid(n.range))
          goEra(n.id, undefined, { keepReader: true })
        }
      }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [idx, goEra, setYear])

  // keep the current era visible on narrow screens
  useEffect(() => {
    const s = scroller.current
    if (!s || idx < 0 || s.scrollWidth <= s.clientWidth) return
    const x = (eraSpan[idx].x0 + eraSpan[idx].x1) / 2
    s.scrollTo({ left: x * s.scrollWidth - s.clientWidth / 2, behavior: 'smooth' })
  }, [idx])

  const headX = year !== null && current ? yearToX(year) : null

  return (
    <footer className="dock" data-tour="timeline" aria-label="Timeline">
      {/* a slim strip at rest; it grows upward over the page to show book marks while in use */}
      <div className="dock-panel">
      <div className="dock-bar">
        <div className="dock-readout" aria-live="polite">
          {current ? (
            <>
              <span className="dock-year">{year !== null ? fmtYear(year) : ''}</span>
              <span className="dock-era" style={{ '--c': current.color } as React.CSSProperties}>
                {current.name}
              </span>
            </>
          ) : (
            <span className="dock-era">Choose a point on the timeline</span>
          )}
        </div>
        <div className="dock-legend" aria-hidden>
          <span><i className="m-ot" /> OT book</span>
          <span><i className="m-nt" /> NT book</span>
          <span><i className="m-w" /> Other writing</span>
          <span className="dock-scale">Early eras compressed</span>
        </div>
      </div>
      <div className="dock-scroll" ref={scroller}>
        <div className="tl" ref={track} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
          {/* the slider is a sibling of the book marks, so no interactive element is nested inside another */}
          <div
            className="tl-slider"
            role="slider"
            tabIndex={0}
            aria-label="Timeline: use left and right arrows to change era, Shift plus arrow to move 10 years"
            aria-valuemin={eras[0].range.from}
            aria-valuemax={eras.at(-1)!.range.to}
            aria-valuenow={year ?? undefined}
            aria-valuetext={current ? `${year !== null ? fmtYear(year) : ''}, ${current.name}` : 'No era selected'}
            onKeyDown={onKey}
          />
          <div className="tl-marks">
            {marks.map((m) => (
              <button
                key={m.key}
                className={`tl-mark tl-mark-${m.kind}`}
                style={{ left: `${m.x * 100}%` }}
                title={m.label}
                aria-label={m.label}
                tabIndex={-1}
                onClick={() => goEra(m.era, m.focus)}
              />
            ))}
          </div>
          <div className="tl-bands">
            {eraSpan.map(({ era, x0, x1 }) => (
              <div
                key={era.id}
                className={`tl-band ${era.id === eraId ? 'is-on' : ''}`}
                title={`${era.name} · ${fmtRange(era.range)}`}
                style={{ left: `${x0 * 100}%`, width: `${(x1 - x0) * 100}%`, '--c': era.color } as React.CSSProperties}
              >
                <span className="tl-band-name">{era.name}</span>
              </div>
            ))}
          </div>
          <div className="tl-ticks" aria-hidden>
            {[-2000, -1500, -1000, -500, -1, 100, 300, 500, 1000, 1500].map((y) => (
              <span key={y} style={{ left: `${yearToX(y) * 100}%` }}>
                {y === -1 ? 'BC | AD' : fmtYear(y)}
              </span>
            ))}
          </div>
          {headX !== null && (
            <div className="tl-head" style={{ left: `${headX * 100}%` }} aria-hidden>
              <span className="tl-head-knob" />
            </div>
          )}
        </div>
      </div>
      </div>
    </footer>
  )
}
