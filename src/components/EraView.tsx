import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { useParams, useSearchParams, Navigate } from 'react-router'
import { eraById, booksWrittenIn, booksSetIn, writingsIn, evidenceIn } from '../lib/data'
import type { Era } from '../data/types'
import { fmtRange, mid } from '../lib/years'
import { activeEventId } from '../lib/events'
import { usePrefs, useUI, reducedMotion } from '../store'
import { ConfBadge } from './Confidence'
import { RefList } from './RefChip'
import { Sources } from './Sources'
import { BookCard, BookSetRow } from './BookCard'
import { WritingCard } from './WritingCard'
import { EvidenceCard } from './EvidenceCard'
import { EraHeader, Stage } from './EraHeader'
import { PlaceLink } from './PlaceLink'

const ScrollEra = lazy(() => import('./ScrollEra'))

export default function EraView() {
  const { eraId = '' } = useParams()
  const era = eraById[eraId]
  const setYear = useUI((s) => s.setYear)
  const year = useUI((s) => s.year)

  // keep the playhead inside the era being shown
  useEffect(() => {
    if (!era) return
    if (year === null || year < era.range.from || year >= era.range.to) setYear(mid(era.range))
  }, [era, year, setYear])

  const layout = usePrefs((s) => s.layout)
  if (!era) return <Navigate to="/era/patriarchs" replace />
  if (layout === 'scroll')
    return (
      <Suspense fallback={<div className="page-loading" />}>
        <ScrollEra era={era} />
      </Suspense>
    )
  return (
    <div className="era-view" style={{ '--era': era.color } as React.CSSProperties}>
      <section className="col col-left" aria-label="What happened">
        <EventList era={era} />
      </section>
      <section className="col col-center" aria-label="Era overview">
        <EraHeader era={era} />
        <Suspense fallback={<div className="stage stage-loading" />}>
          <Stage era={era} />
        </Suspense>
      </section>
      <section className="col col-right" aria-label="Books, writings and evidence" data-tour="content">
        <ContentTabs era={era} />
      </section>
    </div>
  )
}

function EventList({ era }: { era: Era }) {
  const year = useUI((s) => s.year)
  const [params] = useSearchParams()
  const focus = params.get('focus')
  const listRef = useRef<HTMLOListElement>(null)

  const activeId = useMemo(() => activeEventId(era, year), [year, era])

  useEffect(() => {
    const id = focus?.startsWith('event:') ? focus.slice(6) : activeId
    if (!id || !matchMedia('(min-width: 1200px)').matches) return
    listRef.current?.querySelector(`[data-id="${id}"]`)?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' })
  }, [activeId, focus])

  return (
    <>
      <h2 className="col-title">What happened</h2>
      <p className="col-sub">Events in order, each with its evidence. Drag the timeline to move through them.</p>
      <ol className="events" ref={listRef}>
        {era.events.map((ev) => (
          <li key={ev.id} data-id={ev.id} className={`event ${ev.id === activeId ? 'is-now' : ''} ${focus === `event:${ev.id}` ? 'is-focus' : ''}`}>
            <div className="event-date">
              {fmtRange(ev.date, ev.confidence !== 'attested')}
              <ConfBadge c={ev.confidence} />
            </div>
            <h3 className="event-title">{ev.title}</h3>
            <p className="event-text">{ev.text}</p>
            <PlaceLink id={ev.place} />
            <RefList refs={ev.refs} />
            <Sources ids={ev.sources} />
          </li>
        ))}
      </ol>
    </>
  )
}

type Tab = 'bible' | 'writings' | 'evidence'

function ContentTabs({ era }: { era: Era }) {
  const dating = usePrefs((s) => s.dating)
  const [params, setParams] = useSearchParams()
  const focus = params.get('focus')
  const written = booksWrittenIn(era.id, dating)
  const setIn = booksSetIn(era.id, dating)
  const ws = writingsIn(era.id)
  const ev = evidenceIn(era.id)

  const focusTab: Tab | null = focus?.startsWith('book:') ? 'bible' : focus?.startsWith('writing:') ? 'writings' : focus?.startsWith('evidence:') ? 'evidence' : null
  const defaultTab: Tab = written.length || setIn.length ? 'bible' : ws.length ? 'writings' : 'evidence'
  const [tab, setTab] = useState<Tab>(focusTab ?? defaultTab)
  const [openId, setOpenId] = useState<string | null>(focus && focusTab ? focus : null)

  // reset when era or focus changes
  useEffect(() => {
    setTab(focusTab ?? defaultTab)
    setOpenId(focus && focusTab ? focus : null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [era.id, focus])

  const toggle = (key: string) => {
    setOpenId((cur) => (cur === key ? null : key))
    if (focus) setParams((p) => (p.delete('focus'), p), { replace: true })
  }

  const tabs: { id: Tab; label: string; n: number }[] = [
    { id: 'bible', label: 'Bible books', n: written.length + setIn.length },
    { id: 'writings', label: 'Writings', n: ws.length },
    { id: 'evidence', label: 'Evidence', n: ev.length },
  ]

  return (
    <>
      <h2 className="sr-only">Books, writings and evidence for this era</h2>
      <div
        className="tabs"
        role="tablist"
        aria-label="Content for this era"
        onKeyDown={(e) => {
          // WAI-ARIA tabs: ←/→ move between tabs, Home/End jump to the ends
          const i = tabs.findIndex((t) => t.id === tab)
          const n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null
          if (n === null) return
          e.preventDefault()
          e.stopPropagation()
          const next = tabs[(n + tabs.length) % tabs.length]
          setTab(next.id)
          document.getElementById(`tab-${next.id}`)?.focus()
        }}
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            id={`tab-${t.id}`}
            role="tab"
            aria-selected={tab === t.id}
            aria-controls="era-tabpanel"
            tabIndex={tab === t.id ? 0 : -1}
            className="tab"
            onClick={() => setTab(t.id)}
          >
            {t.label} <span className="tab-n" aria-label={`(${t.n})`}>{t.n}</span>
          </button>
        ))}
      </div>
      <div className="tab-panel" role="tabpanel" id="era-tabpanel" aria-labelledby={`tab-${tab}`} tabIndex={0}>
        {tab === 'bible' && (
          <>
            <h3 className="group-title">Written in this era</h3>
            <p className="col-sub">
              Books that took written form now ({dating} dating). Open one to see who wrote it, when, why, and its key passages.
            </p>
            {written.length ? (
              <div className="cards">
                {written.map((b) => (
                  <BookCard key={b.id} book={b} open={openId === `book:${b.id}`} onToggle={() => toggle(`book:${b.id}`)} scrollOnOpen={focus === `book:${b.id}`} />
                ))}
              </div>
            ) : (
              <p className="empty">No biblical book is dated to this era under {dating} dating.</p>
            )}
            {setIn.length > 0 && (
              <>
                <h3 className="group-title">Set in this era, written later</h3>
                <p className="col-sub">These books tell this era’s story but reached written form in a later period.</p>
                <ul className="set-rows">
                  {setIn.map((b) => (
                    <BookSetRow key={b.id} book={b} />
                  ))}
                </ul>
              </>
            )}
          </>
        )}
        {tab === 'writings' && (
          <>
            <p className="col-sub">Letters, histories and records from outside the Bible that show what people believed, read and saw.</p>
            {ws.length ? (
              <div className="cards">
                {ws.map((w) => (
                  <WritingCard key={w.id} w={w} open={openId === `writing:${w.id}`} onToggle={() => toggle(`writing:${w.id}`)} scrollOnOpen={focus === `writing:${w.id}`} />
                ))}
              </div>
            ) : (
              <p className="empty">No extra-biblical writings are listed for this era yet. See the events and evidence.</p>
            )}
          </>
        )}
        {tab === 'evidence' && (
          <>
            <p className="col-sub">Objects you can see in museums today that anchor this era in time.</p>
            {ev.length ? (
              <div className="cards">
                {ev.map((x) => (
                  <EvidenceCard key={x.id} x={x} open={openId === `evidence:${x.id}`} onToggle={() => toggle(`evidence:${x.id}`)} scrollOnOpen={focus === `evidence:${x.id}`} />
                ))}
              </div>
            ) : (
              <p className="empty">No key artifact is listed for this era. The events on the left cite their sources.</p>
            )}
          </>
        )}
      </div>
    </>
  )
}
