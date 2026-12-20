import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { ArrowRight, ArrowLeft, ArrowDown } from 'lucide-react'
import type { Era } from '../data/types'
import { eras, eraIndex, booksSetIn } from '../lib/data'
import { pairEra, NOTE_KINDS, type Note } from '../lib/pair'
import { activeEventId } from '../lib/events'
import { fmtRange, mid } from '../lib/years'
import { useGoEra } from '../lib/nav'
import { usePrefs, useUI, reducedMotion } from '../store'
import { EraHeader, Stage } from './EraHeader'
import { PlaceLink } from './PlaceLink'
import { ConfBadge } from './Confidence'
import { RefList } from './RefChip'
import { Sources } from './Sources'
import { BookCard, BookSetRow } from './BookCard'
import { WritingCard } from './WritingCard'
import { EvidenceCard } from './EvidenceCard'

const NOTE_LABEL: Record<Note['kind'], string> = { book: 'Written about now', writing: 'Writings', evidence: 'Evidence' }
const INDEX_TITLE: Record<Note['kind'], string> = { book: 'Bible books written in this era', writing: 'Other writings', evidence: 'Evidence' }
const GLANCE: Record<Note['kind'], [string, string]> = { book: ['Bible book written', 'Bible books written'], writing: ['other writing', 'other writings'], evidence: ['artifact', 'artifacts'] }
const behavior = (): ScrollBehavior => (reducedMotion() ? 'auto' : 'smooth')
/** The reading line: an event becomes "now" once its top passes this share of the view. */
const READING_LINE = 0.35

const noteName = (n: Note) => ('name' in n.item ? n.item.name : n.item.title)

/**
 * The era as one handscroll (emakimono): a single reading path from the era's title,
 * through the map, through each event in turn, to the threshold of the next era.
 * Books, writings and artifacts sit in the margin beside the event they belong to.
 */
export default function ScrollEra({ era }: { era: Era }) {
  const dating = usePrefs((s) => s.dating)
  const year = useUI((s) => s.year)
  const yearFrom = useUI((s) => s.yearFrom)
  const setYear = useUI((s) => s.setYear)
  const goEra = useGoEra()
  const [params, setParams] = useSearchParams()
  const focus = params.get('focus')
  const scroller = useRef<HTMLDivElement>(null)

  const notes = useMemo(() => pairEra(era, dating), [era, dating])
  const setIn = booksSetIn(era.id, dating)
  const allNotes = useMemo(() => [...notes.values()].flat(), [notes])
  const firstWithNotes = era.events.find((e) => notes.get(e.id)?.length)?.id

  const focusNote = focus && /^(book|writing|evidence):/.test(focus) ? focus : null
  const [openId, setOpenId] = useState<string | null>(focusNote)
  useEffect(() => setOpenId(focusNote), [era.id, focusNote])

  const toggle = (key: string) => {
    setOpenId((cur) => (cur === key ? null : key))
    if (focus) setParams((p) => (p.delete('focus'), p), { replace: true })
  }

  const activeId = useMemo(() => activeEventId(era, year), [year, era])

  // Scrolls the page itself starts: reading the position pauses until they settle,
  // so a smooth scroll does not drag the playhead through every event on its way.
  const quietUntil = useRef(0)
  const scrollTo = (el: Element | null | undefined, block: ScrollLogicalPosition = 'start') => {
    if (!el) return
    quietUntil.current = performance.now() + (reducedMotion() ? 50 : 900)
    el.scrollIntoView({ block, behavior: behavior() })
  }

  // A new era starts at the top of its scroll, unless a link asked for a particular event.
  const [returnTo, setReturnTo] = useState<string | null>(null)
  useEffect(() => {
    setReturnTo(null)
    const el = scroller.current
    if (!el) return
    if (focus?.startsWith('event:')) scrollTo(el.querySelector(`[data-id="${focus.slice(6)}"]`))
    else if (!focusNote) el.scrollTo({ top: 0 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [era.id, focus])

  // Reading moves the playhead: the last event whose top has passed the reading line is "now".
  // At the very end of the scroll the last event is, so a jump to the bottom still lands.
  useEffect(() => {
    const root = scroller.current
    if (!root) return
    let raf = 0
    const read = () => {
      raf = 0
      if (performance.now() < quietUntil.current) return
      const items = [...root.querySelectorAll<HTMLElement>('.scroll-event')]
      if (!items.length) return
      const atEnd = root.scrollTop + root.clientHeight >= root.scrollHeight - 4
      const line = root.getBoundingClientRect().top + root.clientHeight * READING_LINE
      const hit = atEnd ? items.at(-1) : items.filter((n) => n.getBoundingClientRect().top <= line).at(-1)
      const ev = hit && era.events.find((x) => x.id === hit.dataset.id)
      if (ev && ev.id !== activeEventId(era, useUI.getState().year)) setYear(mid(ev.date), 'scroll')
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read)
    }
    root.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      root.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [era, setYear])

  // ...and moving the timeline within an era unrolls the scroll to the matching event.
  useEffect(() => {
    if (yearFrom !== 'dock' || !activeId) return
    scrollTo(scroller.current?.querySelector(`[data-id="${activeId}"]`))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [year, yearFrom, activeId])

  const openFromIndex = (key: string) => {
    setOpenId(key)
    requestAnimationFrame(() => scrollTo(document.getElementById(key.replace(':', '-')), 'center'))
  }

  // A place name scrolls up to the map; a button there leads back to the event.
  const showPlace = (eventId: string) => {
    setReturnTo(eventId)
    scrollTo(scroller.current?.querySelector('.scroll-stage'))
  }
  const back = () => {
    const id = returnTo
    setReturnTo(null)
    scrollTo(scroller.current?.querySelector(`[data-id="${id}"]`))
    scroller.current?.querySelector<HTMLElement>(`[data-id="${id}"] .place-link`)?.focus({ preventScroll: true })
  }
  const returnEvent = era.events.find((e) => e.id === returnTo)

  const i = eraIndex(era.id)
  const prev = eras[i - 1]
  const next = eras[i + 1]
  const counts = NOTE_KINDS.map((k) => [k, allNotes.filter((n) => n.kind === k).length] as const).filter(([, n]) => n > 0)

  return (
    <div className="era-scroll" ref={scroller} style={{ '--era': era.color } as React.CSSProperties}>
      <article className="scroll-inner">
        <div className="scroll-head">
          <EraHeader era={era} steps={false} />
          {/* the margin beside the title holds a quiet account of what the scroll contains */}
          <aside className="scroll-glance" aria-labelledby="scroll-glance-h">
            <h2 id="scroll-glance-h" className="scroll-label">
              In this era
            </h2>
            <ul>
              <li>
                <strong>{era.events.length}</strong> {era.events.length === 1 ? 'event' : 'events'}
              </li>
              {counts.map(([k, n]) => (
                <li key={k}>
                  <strong>{n}</strong> {GLANCE[k][n === 1 ? 0 : 1]}
                </li>
              ))}
              {setIn.length > 0 && (
                <li>
                  <strong>{setIn.length}</strong> {setIn.length === 1 ? 'book' : 'books'} set here, written later
                </li>
              )}
            </ul>
            {(allNotes.length > 0 || setIn.length > 0) && (
              <button className="link glance-link" onClick={() => scrollTo(document.getElementById('scroll-index-h'))}>
                See them all <ArrowDown size={14} aria-hidden />
              </button>
            )}
          </aside>
        </div>

        <div className="scroll-stage">
          <Suspense fallback={<div className="stage stage-loading" />}>
            <Stage era={era} />
          </Suspense>
          {returnEvent && (
            <button className="btn stage-return" onClick={back}>
              <ArrowDown size={15} aria-hidden /> Back to “{returnEvent.title}”
            </button>
          )}
        </div>

        <section className="scroll-events" aria-labelledby="scroll-events-h">
          <h2 id="scroll-events-h" className="scroll-label">
            What happened
          </h2>
          <ol className="scroll-list">
            {era.events.map((ev) => {
              const side = notes.get(ev.id) ?? []
              return (
                <li
                  key={ev.id}
                  data-id={ev.id}
                  className={`scroll-event ${ev.id === activeId ? 'is-now' : ''} ${focus === `event:${ev.id}` ? 'is-focus' : ''}`}
                >
                  <div className="scroll-text">
                    <div className="event-date">
                      {fmtRange(ev.date, ev.confidence !== 'attested')}
                      <ConfBadge c={ev.confidence} />
                    </div>
                    <h3 className="scroll-event-title">{ev.title}</h3>
                    <p className="scroll-event-text">{ev.text}</p>
                    <div className="scroll-meta">
                      <PlaceLink id={ev.place} onShow={() => showPlace(ev.id)} />
                      <RefList refs={ev.refs} />
                      <Sources ids={ev.sources} />
                    </div>
                  </div>
                  {side.length > 0 && (
                    <aside className="scroll-notes" aria-label={`Books, writings and evidence beside “${ev.title}”`} data-tour={ev.id === firstWithNotes ? 'content' : undefined}>
                      {NOTE_KINDS.map((kind) => {
                        const group = side.filter((n) => n.kind === kind)
                        if (!group.length) return null
                        return (
                          <div key={kind} className={`note-group note-${kind}`}>
                            <h4 className="note-kind">
                              {NOTE_LABEL[kind]}
                              {group.length > 1 && <span className="note-n"> · {group.length}</span>}
                            </h4>
                            <ul className="note-list">
                              {group.map((n) => (
                                <li key={n.key}>
                                  {n.kind === 'book' && <BookCard note book={n.item} open={openId === n.key} onToggle={() => toggle(n.key)} scrollOnOpen={focus === n.key} />}
                                  {n.kind === 'writing' && <WritingCard note w={n.item} open={openId === n.key} onToggle={() => toggle(n.key)} scrollOnOpen={focus === n.key} />}
                                  {n.kind === 'evidence' && <EvidenceCard note x={n.item} open={openId === n.key} onToggle={() => toggle(n.key)} scrollOnOpen={focus === n.key} />}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )
                      })}
                    </aside>
                  )}
                </li>
              )
            })}
          </ol>
        </section>

        {(allNotes.length > 0 || setIn.length > 0) && (
          <section className="scroll-index" aria-labelledby="scroll-index-h">
            <h2 id="scroll-index-h" className="scroll-label">
              This era at a glance
            </h2>
            {NOTE_KINDS.map((kind) => {
              const group = allNotes.filter((n) => n.kind === kind)
              if (!group.length) return null
              return (
                <div key={kind}>
                  <h3 className="index-title">{INDEX_TITLE[kind]}</h3>
                  <ul className="index-list">
                    {group.map((n) => (
                      <li key={n.key}>
                        <button className="index-item" onClick={() => openFromIndex(n.key)}>
                          {noteName(n)}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
            {setIn.length > 0 && (
              <>
                <h3 className="index-title">Set in this era, written later</h3>
                <ul className="set-rows">
                  {setIn.map((b) => (
                    <BookSetRow key={b.id} book={b} />
                  ))}
                </ul>
              </>
            )}
          </section>
        )}

        <nav className="scroll-threshold" aria-label="Previous and next era">
          {next ? (
            <button className="threshold-next" onClick={() => goEra(next.id)} style={{ '--next': next.color } as React.CSSProperties}>
              <span className="threshold-eyebrow">Next · {fmtRange(next.range, i + 1 < 6)}</span>
              <span className="threshold-name">
                {next.name} <ArrowRight size={20} aria-hidden />
              </span>
              <span className="threshold-tagline">{next.tagline}</span>
            </button>
          ) : (
            <p className="threshold-end">The end of the scroll: the King James Bible, 1611.</p>
          )}
          {prev && (
            <button className="btn btn-ghost threshold-prev" onClick={() => goEra(prev.id)}>
              <ArrowLeft size={16} aria-hidden /> Back to {prev.name}
            </button>
          )}
        </nav>
      </article>
    </div>
  )
}
