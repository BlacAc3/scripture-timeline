import type { Book, Era, Evidence, HistEvent, Range, Writing } from '../data/types'
import { parseRef } from '../bible/refs'
import { booksWrittenIn, bookDate, evidenceIn, writingsIn, type Dating } from './data'

/** One side-note beside an event: a book written then, a writing, or an artifact. */
export type Note =
  | { kind: 'book'; key: string; item: Book }
  | { kind: 'writing'; key: string; item: Writing }
  | { kind: 'evidence'; key: string; item: Evidence }

/** The order the kinds appear in, in the margin and in the index. */
export const NOTE_KINDS = ['book', 'writing', 'evidence'] as const

const bookIds = (refs: string[]) => new Set(refs.map((r) => parseRef(r)?.book).filter(Boolean) as string[])

/** Years between two ranges (0 when they overlap). */
const gap = (a: Range, b: Range) => Math.max(0, a.from - b.to, b.from - a.to)

/**
 * Places each of an era's books, writings and artifacts beside the event it belongs to.
 * A Bible book goes beside the event nearest to when it was written. An artifact or
 * writing goes beside an event that cites the same book of Scripture, if one does;
 * among equals, and otherwise, the nearest event in time wins.
 */
export function pairEra(era: Era, dating: Dating): Map<string, Note[]> {
  const out = new Map<string, Note[]>(era.events.map((e) => [e.id, []]))
  if (!era.events.length) return out
  const evBooks = era.events.map((e) => bookIds(e.refs))

  const place = (note: Note, date: Range, books: Set<string>) => {
    let best: HistEvent = era.events[0]
    let bestScore = Infinity
    era.events.forEach((e, i) => {
      const shared = [...books].some((b) => evBooks[i].has(b))
      const score = (shared ? 0 : 10_000) + gap(date, e.date)
      if (score < bestScore) {
        bestScore = score
        best = e
      }
    })
    out.get(best.id)!.push(note)
  }

  for (const x of evidenceIn(era.id)) place({ kind: 'evidence', key: `evidence:${x.id}`, item: x }, x.date, bookIds(x.refs))
  for (const b of booksWrittenIn(era.id, dating)) place({ kind: 'book', key: `book:${b.id}`, item: b }, bookDate(b, dating), new Set())
  for (const w of writingsIn(era.id)) place({ kind: 'writing', key: `writing:${w.id}`, item: w }, w.date, bookIds(w.refs))
  return out
}
