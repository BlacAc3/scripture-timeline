import { eras, eraById } from '../data/eras'
import { books } from '../data/books'
import { writings } from '../data/writings'
import { evidence } from '../data/evidence'
import type { Book } from '../data/types'
import { eraAt, mid } from './years'

export type Dating = 'scholarly' | 'traditional'

export const bookDate = (b: Book, d: Dating) => (d === 'scholarly' ? b.dateScholarly : b.dateTraditional)

/** Era a book was written in, under the chosen dating view. */
export function bookEra(b: Book, d: Dating): string {
  return d === 'scholarly' ? b.writtenEra : eraAt(mid(b.dateTraditional)).id
}

export function booksWrittenIn(eraId: string, d: Dating) {
  return books.filter((b) => bookEra(b, d) === eraId)
}
export function booksSetIn(eraId: string, d: Dating) {
  return books.filter((b) => b.describesEras.includes(eraId) && bookEra(b, d) !== eraId)
}
export const writingsIn = (eraId: string) => writings.filter((w) => w.era === eraId)
export const evidenceIn = (eraId: string) => evidence.filter((x) => x.era === eraId)

export function eraIndex(id: string) {
  return eras.findIndex((e) => e.id === id)
}
export { eras, eraById }

/** How many items cite each source (for the Sources page). */
export const citations: Record<string, { label: string; to: string }[]> = (() => {
  const m: Record<string, { label: string; to: string }[]> = {}
  const add = (ids: string[], label: string, to: string) => ids.forEach((s) => (m[s] ??= []).push({ label, to }))
  for (const e of eras) for (const ev of e.events) add(ev.sources, ev.title, `/era/${e.id}?focus=event:${ev.id}`)
  for (const b of books) add(b.sources, b.name, `/era/${b.writtenEra}?focus=book:${b.id}`)
  for (const w of writings) add(w.sources, w.title, `/era/${w.era}?focus=writing:${w.id}`)
  for (const x of evidence) add(x.sources, x.name, `/era/${x.era}?focus=evidence:${x.id}`)
  return m
})()
