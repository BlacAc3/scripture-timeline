import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'motion/react'
import MiniSearch from 'minisearch'
import { Search, BookOpen, Clock, ScrollText, Landmark, CornerDownLeft } from 'lucide-react'
import { eras } from '../data/eras'
import { books } from '../data/books'
import { writings } from '../data/writings'
import { evidence } from '../data/evidence'
import { parseRef, formatRef } from '../bible/refs'
import { useGoEra, useReader } from '../lib/nav'
import { useUI } from '../store'
import { useFocusTrap } from '../lib/useFocusTrap'
import { fmtRange } from '../lib/years'

interface DataDoc { id: string; kind: 'era' | 'event' | 'book' | 'writing' | 'evidence'; title: string; body: string; era: string; focus?: string; meta: string }

const dataDocs: DataDoc[] = [
  ...eras.map((e) => ({ id: `era:${e.id}`, kind: 'era' as const, title: e.name, body: `${e.tagline} ${e.summary}`, era: e.id, meta: fmtRange(e.range) })),
  ...eras.flatMap((e) => e.events.map((ev) => ({ id: `event:${ev.id}`, kind: 'event' as const, title: ev.title, body: ev.text, era: e.id, focus: `event:${ev.id}`, meta: `${fmtRange(ev.date)} · ${e.name}` }))),
  ...books.map((b) => ({ id: `book:${b.id}`, kind: 'book' as const, title: b.name, body: `${b.origin} ${b.authorTraditional} ${b.authorScholarly} ${b.audience}`, era: b.writtenEra, focus: `book:${b.id}`, meta: `${b.section}` })),
  ...writings.map((w) => ({ id: `writing:${w.id}`, kind: 'writing' as const, title: w.title, body: `${w.author} ${w.summary} ${w.whyItMatters} ${w.excerpt.text}`, era: w.era, focus: `writing:${w.id}`, meta: `${w.kind} · ${fmtRange(w.date)}` })),
  ...evidence.map((x) => ({ id: `evidence:${x.id}`, kind: 'evidence' as const, title: x.name, body: `${x.significance} ${x.housedAt}`, era: x.era, focus: `evidence:${x.id}`, meta: `${x.housedAt}` })),
]
const dataIndex = new MiniSearch<DataDoc>({ fields: ['title', 'body'], storeFields: ['id'], searchOptions: { prefix: true, fuzzy: 0.2, boost: { title: 3 } } })
dataIndex.addAll(dataDocs)
const docById = new Map(dataDocs.map((d) => [d.id, d]))
const ICON = { era: Clock, event: Clock, book: BookOpen, writing: ScrollText, evidence: Landmark }

let worker: Worker | null = null
function getWorker() {
  if (!worker) {
    worker = new Worker(new URL('../bible/search.worker.ts', import.meta.url), { type: 'module' })
    worker.postMessage({ type: 'init', url: `${location.origin}${import.meta.env.BASE_URL}bible/web/all.json` })
  }
  return worker
}

type Item = { key: string; icon: typeof Clock; title: string; meta: string; run: () => void; text?: string }

export function SearchDialog() {
  const setOpen = useUI((s) => s.setSearchOpen)
  const { open } = useReader()
  const goEra = useGoEra()
  const [q, setQ] = useState('')
  const [verses, setVerses] = useState<{ ref: string; text: string; terms: string[] }[]>([])
  const [total, setTotal] = useState(0)
  const [busy, setBusy] = useState(false)
  const [sel, setSel] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const dialog = useRef<HTMLDivElement>(null)
  useFocusTrap(dialog)
  const seq = useRef(0)

  useEffect(() => {
    input.current?.focus()
    const w = getWorker()
    const h = (e: MessageEvent) => {
      if (e.data.type === 'results' && e.data.seq === seq.current) {
        setVerses(e.data.hits)
        setTotal(e.data.total)
        setBusy(false)
      }
    }
    w.addEventListener('message', h)
    return () => w.removeEventListener('message', h)
  }, [])

  useEffect(() => {
    setSel(0)
    if (q.trim().length < 2) {
      setVerses([])
      setTotal(0)
      return
    }
    setBusy(true)
    const t = setTimeout(() => getWorker().postMessage({ type: 'query', q, seq: ++seq.current, url: `${location.origin}${import.meta.env.BASE_URL}bible/web/all.json` }), 160)
    return () => clearTimeout(t)
  }, [q])

  const close = () => setOpen(false)
  const items: Item[] = useMemo(() => {
    const out: Item[] = []
    const r = parseRef(q)
    if (r) out.push({ key: 'ref', icon: BookOpen, title: `Open ${formatRef(r)}`, meta: 'Scripture reader', run: () => open(q) })
    if (q.trim().length > 1)
      for (const h of dataIndex.search(q).slice(0, 8)) {
        const d = docById.get(h.id as string)!
        out.push({ key: d.id, icon: ICON[d.kind], title: d.title, meta: d.meta, run: () => goEra(d.era, d.focus) })
      }
    for (const v of verses) out.push({ key: `v:${v.ref}`, icon: BookOpen, title: v.ref, meta: 'WEB', text: v.text, run: () => open(v.ref) })
    return out
  }, [q, verses, open, goEra])

  const choose = (it: Item) => {
    close()
    it.run()
  }
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') close()
    else if (e.key === 'ArrowDown') (e.preventDefault(), setSel((s) => Math.min(items.length - 1, s + 1)))
    else if (e.key === 'ArrowUp') (e.preventDefault(), setSel((s) => Math.max(0, s - 1)))
    else if (e.key === 'Enter' && items[sel]) (e.preventDefault(), choose(items[sel]))
  }
  useEffect(() => {
    document.querySelector(`.search-item[data-i="${sel}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [sel])

  const firstVerse = items.findIndex((i) => i.key.startsWith('v:'))
  return (
    <>
      <motion.div className="scrim scrim-top" onClick={close} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.div ref={dialog} className="search" role="dialog" aria-modal="true" aria-label="Search" initial={{ opacity: 0, y: -12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }} onKeyDown={onKey}>
        <div className="search-input">
          <Search size={18} aria-hidden />
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search verses, books, events… or type a reference like Acts 18:12"
            aria-label="Search"
            role="combobox"
            aria-expanded={items.length > 0}
            aria-autocomplete="list"
            aria-controls="search-results"
            aria-activedescendant={items[sel] ? `si-${sel}` : undefined}
          />
          <kbd>Esc</kbd>
        </div>
        <div className="search-results">
          {q.trim().length < 2 && (
            <p className="search-empty">
              Try <button className="link" onClick={() => setQ('Gallio')}>Gallio</button>, <button className="link" onClick={() => setQ('Didache')}>Didache</button>,{' '}
              <button className="link" onClick={() => setQ('in the beginning was the word')}>in the beginning was the word</button> or <button className="link" onClick={() => setQ('Isa 53')}>Isa 53</button>.
              <span className="search-hint"><kbd>↑</kbd><kbd>↓</kbd> to move · <kbd>Enter</kbd> to open · <kbd>Esc</kbd> to close</span>
            </p>
          )}
          <div id="search-results" role="listbox" aria-label="Search results">
            {items.map((it, i) => (
              <div key={it.key} role="presentation">
                {i === firstVerse && <div className="search-group" aria-hidden>Verses (WEB) · {total} match{total === 1 ? '' : 'es'}</div>}
                {i === (items[0]?.key === 'ref' ? 1 : 0) && !it.key.startsWith('v:') && <div className="search-group" aria-hidden>Timeline, books &amp; sources</div>}
                <div id={`si-${i}`} data-i={i} role="option" tabIndex={-1} aria-selected={i === sel} className={`search-item ${i === sel ? 'is-sel' : ''}`} onMouseEnter={() => setSel(i)} onClick={() => choose(it)}>
                  <it.icon size={16} aria-hidden />
                  <span className="search-main">
                    <span className="search-title">{it.title}</span>
                    {it.text ? <span className="search-text">{it.text}</span> : <span className="search-meta">{it.meta}</span>}
                  </span>
                  {i === sel && <CornerDownLeft size={14} className="search-enter" aria-hidden />}
                </div>
              </div>
            ))}
          </div>
          {q.trim().length >= 2 && busy && !verses.length && <p className="search-empty">Searching all 31,000 verses…</p>}
          {q.trim().length >= 2 && !busy && !items.length && <p className="search-empty">No results for “{q}”. Try a book name, a person, or a reference like “Rom 8”.</p>}
          <p className="sr-only" role="status" aria-live="polite">
            {q.trim().length >= 2 && !busy ? `${items.length} result${items.length === 1 ? '' : 's'}` : ''}
          </p>
        </div>
      </motion.div>
    </>
  )
}
