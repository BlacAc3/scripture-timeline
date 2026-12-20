import { useEffect, useMemo, useRef, useState } from 'react'
import { useFocusTrap } from '../lib/useFocusTrap'
import { motion } from 'motion/react'
import { ChevronLeft, ChevronRight, X, Clock, ExternalLink, Link2, Check, ListOrdered, MapPin } from 'lucide-react'
import { parseRef, canon, canonById, inRef, formatRef, type Ref } from '../bible/refs'
import { loadBook, VERSION_INFO, type Version } from '../bible/loader'
import { loadNivChapter, nivAvailable, bibleGatewayUrl } from '../bible/niv'
import { bookById } from '../data/books'
import { eraById, eras } from '../data/eras'
import { planSteps, stepFor, nextUnread } from '../lib/plan'
import { bookDate, bookEra } from '../lib/data'
import { fmtRange } from '../lib/years'
import { useGoEra, useReader } from '../lib/nav'
import { usePrefs, reducedMotion } from '../store'
import { Link } from 'react-router'

type Load = { state: 'loading' } | { state: 'ok'; verses: [number, string][] } | { state: 'error'; msg: string } | { state: 'niv-off' }

export function Reader({ refStr }: { refStr: string }) {
  const { open, close } = useReader()
  const goEra = useGoEra()
  const version = usePrefs((s) => s.version)
  const setVersion = usePrefs((s) => s.setVersion)
  const dating = usePrefs((s) => s.dating)
  const ref: Ref | null = useMemo(() => parseRef(refStr), [refStr])
  const [load, setLoad] = useState<Load>({ state: 'loading' })
  const body = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const [copied, setCopied] = useState(false)

  const planDone = usePrefs((s) => s.planDone)
  const setPlanStep = usePrefs((s) => s.setPlanStep)
  const cb = ref ? canonById[ref.book] : null
  const book = ref ? bookById[ref.book] : null

  useFocusTrap(panel)
  useEffect(() => {
    panel.current?.focus()
  }, [])
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [close])

  useEffect(() => {
    if (!ref) return
    let live = true
    setLoad({ state: 'loading' })
    const go = async (): Promise<Load> => {
      if (version === 'niv') {
        if (!nivAvailable) return { state: 'niv-off' }
        return { state: 'ok', verses: await loadNivChapter(ref.book, ref.chapter) }
      }
      const b = await loadBook(version, ref.book)
      const ch = b.chapters[ref.chapter - 1]
      if (!ch) throw new Error('Chapter not found')
      return { state: 'ok', verses: ch.map((t, i) => [i + 1, t] as [number, string]).filter(([, t]) => t) }
    }
    go()
      .then((r) => live && setLoad(r))
      .catch((e) => live && setLoad({ state: 'error', msg: String(e.message ?? e) }))
    return () => {
      live = false
    }
  }, [ref?.book, ref?.chapter, version]) // eslint-disable-line react-hooks/exhaustive-deps

  // scroll to the highlighted verse
  useEffect(() => {
    if (load.state !== 'ok' || !ref) return
    const el = ref.verse ? body.current?.querySelector('.v.is-hl') : null
    if (el) el.scrollIntoView({ block: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' })
    else body.current?.scrollTo({ top: 0 })
  }, [load, ref])

  const goChapter = (bookId: string, ch: number) => open(`${bookId} ${ch}`, true)
  const step = (d: number) => {
    if (!ref || !cb) return
    const n = ref.chapter + d
    if (n >= 1 && n <= cb.verses.length) return goChapter(ref.book, n)
    const bi = canon.indexOf(cb) + d
    if (bi < 0 || bi >= canon.length) return
    goChapter(canon[bi].id, d > 0 ? 1 : canon[bi].verses.length)
  }

  const copyLink = async () => {
    await navigator.clipboard?.writeText(location.href).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1400)
  }

  const era = book ? eraById[bookEra(book, dating)] : null
  const planStep = ref ? stepFor(ref.book, ref.chapter) : undefined
  const told = ref ? toldIn(ref.book, ref.chapter) : []
  // a step can hold several passages: walk through them before marking the step read
  const partIdx = planStep ? Math.max(0, planStep.parsed.findIndex((r) => r.book === ref!.book && ref!.chapter >= r.chapter && ref!.chapter <= r.endChapter)) : 0
  const nextInStep = planStep?.refs[partIdx + 1]
  const markAndNext = () => {
    if (!planStep) return
    if (nextInStep) return open(nextInStep)
    setPlanStep(planStep.id, true)
    const nx = nextUnread([...planDone, planStep.id], planStep.id)
    if (nx) open(nx.refs[0])
  }
  const versions: Version[] = ['web', 'kjv', 'niv']

  return (
    <>
      <motion.div className="scrim" onClick={close} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.div
        ref={panel}
        tabIndex={-1}
        className="reader"
        role="dialog"
        aria-modal="true"
        aria-label="Scripture reader"
        initial={reducedMotion() ? false : { x: '100%' }}
        animate={{ x: 0 }}
        exit={reducedMotion() ? { opacity: 0 } : { x: '100%' }}
        transition={{ type: 'tween', duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="reader-head">
          <div className="reader-row">
            <h2 className="reader-title">{ref ? formatRef(ref) : 'Scripture'}</h2>
            <button className="icon-btn" onClick={copyLink} aria-label="Copy link to this passage" title="Copy link">
              {copied ? <Check size={17} /> : <Link2 size={17} />}
            </button>
            <button className="icon-btn" onClick={close} aria-label="Close reader (Esc)">
              <X size={18} />
            </button>
          </div>
          {ref && cb && (
            <div className="reader-row reader-nav">
              <button className="icon-btn" onClick={() => step(-1)} aria-label="Previous chapter">
                <ChevronLeft size={18} />
              </button>
              <select aria-label="Book" value={ref.book} onChange={(e) => goChapter(e.target.value, 1)}>
                <optgroup label="Old Testament">
                  {canon.filter((b) => b.testament === 'OT').map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </optgroup>
                <optgroup label="New Testament">
                  {canon.filter((b) => b.testament === 'NT').map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </optgroup>
              </select>
              <select aria-label="Chapter" value={ref.chapter} onChange={(e) => goChapter(ref.book, +e.target.value)}>
                {cb.verses.map((_, i) => <option key={i} value={i + 1}>Chapter {i + 1}</option>)}
              </select>
              <button className="icon-btn" onClick={() => step(1)} aria-label="Next chapter">
                <ChevronRight size={18} />
              </button>
              <div className="seg" role="radiogroup" aria-label="Translation">
                {versions.map((v) => (
                  <button key={v} role="radio" aria-checked={version === v} className="seg-btn" onClick={() => setVersion(v)} title={VERSION_INFO[v].full}>
                    {VERSION_INFO[v].label}
                  </button>
                ))}
              </div>
            </div>
          )}
          {book && era && (
            <div className="reader-context">
              <Clock size={14} aria-hidden />
              <span>
                <strong>{book.name}</strong>: {book.section}, written {fmtRange(bookDate(book, dating), true)} ({dating}).
              </span>
              <button className="link" onClick={() => goEra(era.id, `book:${book.id}`, { keepReader: false })}>
                <span className="era-dot" style={{ background: era.color }} aria-hidden /> Show in {era.name}
              </button>
              {told.length > 0 && (
                <div className="reader-told">
                  <MapPin size={14} aria-hidden />
                  <span>Tells:</span>
                  {told.map(({ e, ev }) => (
                    <button key={ev.id} className="link" onClick={() => goEra(e.id, `event:${ev.id}`, { keepReader: false })}>
                      <span className="era-dot" style={{ background: e.color }} aria-hidden /> {ev.title}, {fmtRange(ev.date, true)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
          {planStep && (
            <div className="reader-plan" role="group" aria-label="Reading plan">
              <ListOrdered size={14} aria-hidden />
              <span>
                <Link to="/plan">Reading plan</Link>, step {planSteps.indexOf(planStep) + 1} of {planSteps.length}: <strong>{planStep.event.title}</strong>
                {planStep.refs.length > 1 && ` · passage ${partIdx + 1} of ${planStep.refs.length}`}
                {planDone.includes(planStep.id) && ' · read'}
              </span>
              <button className="btn btn-primary" onClick={markAndNext}>
                {nextInStep ? <>Next: {nextInStep.replace(/-/g, '–')}</> : 'Mark read, go on'} <ChevronRight size={15} aria-hidden />
              </button>
            </div>
          )}
        </div>

        <div className="reader-body" ref={body} tabIndex={0} aria-label="Passage text">
          {!ref && <p className="empty">“{refStr}” is not a reference I recognise. Try something like “John 3:16” or “Gen 12”.</p>}
          {ref && load.state === 'loading' && <div className="skeleton-lines" aria-label="Loading">{Array.from({ length: 8 }, (_, i) => <span key={i} />)}</div>}
          {ref && load.state === 'error' && <p className="empty">Could not load this passage: {load.msg}</p>}
          {ref && load.state === 'niv-off' && (
            <div className="niv-off">
              <h3>NIV is copyrighted</h3>
              <p>
                The New International Version is © Biblica, Inc. and can’t be bundled with this site. You can read this chapter on BibleGateway, or add an API.Bible key (see README) to show the NIV here.
              </p>
              <div className="card-actions">
                <a className="btn btn-primary" href={bibleGatewayUrl(cb!.name, ref.chapter, ref.verse)} target="_blank" rel="noreferrer noopener">
                  Read {formatRef(ref)} (NIV) <ExternalLink size={14} aria-hidden />
                </a>
                <button className="btn" onClick={() => setVersion('web')}>Read WEB here</button>
              </div>
            </div>
          )}
          {ref && load.state === 'ok' && (
            <article className="chapter" lang="en">
              <h3 className="chapter-title">
                {cb?.name} {ref.chapter}
              </h3>
              {load.verses.map(([n, t]) => (
                <p key={n} className={`v ${ref.verse && inRef(ref, ref.chapter, n) ? 'is-hl' : ''}`} id={`v${n}`}>
                  <sup className="vn">{n}</sup>
                  {t}
                </p>
              ))}
            </article>
          )}
        </div>
        <div className="reader-foot">
          {version === 'niv' && !nivAvailable ? 'New International Version · © Biblica, Inc. Not included here; opens on BibleGateway.' : `${VERSION_INFO[version].full} · ${VERSION_INFO[version].license}`}
          {version === 'niv' && nivAvailable && ' · Scripture quotations taken from The Holy Bible, New International Version® NIV®. Used by permission. All rights reserved worldwide.'}
        </div>
      </motion.div>
    </>
  )
}

/** Timeline events whose passages include this chapter. */
function toldIn(book: string, chapter: number) {
  return eras.flatMap((e) =>
    e.events
      .filter((ev) =>
        ev.refs.some((r) => {
          const p = parseRef(r)
          return p && p.book === book && chapter >= p.chapter && chapter <= p.endChapter
        }),
      )
      .map((ev) => ({ e, ev })),
  )
}
