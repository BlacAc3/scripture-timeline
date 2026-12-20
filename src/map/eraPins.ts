import { eraById } from '../data/eras'
import { places } from '../data/places'
import { booksWrittenIn, writingsIn, evidenceIn, type Dating } from '../lib/data'
import { routes, type Route } from './routes'
import { placeXY } from './project'

export type PinKind = 'event' | 'book' | 'writing' | 'evidence'
export interface PinItem {
  kind: PinKind
  label: string
  focus: string
}
export interface Pin {
  place: string
  name: string
  x: number
  y: number
  items: PinItem[]
  kind: PinKind
  /** label hidden until hover/selection because a more important pin is close by */
  minor?: boolean
}

const PRIORITY: PinKind[] = ['event', 'evidence', 'book', 'writing']

export function eraPins(eraId: string, dating: Dating): Pin[] {
  const era = eraById[eraId]
  const m = new Map<string, PinItem[]>()
  const add = (place: string | undefined, item: PinItem) => {
    if (!place || !places[place]) return
    if (!m.has(place)) m.set(place, [])
    m.get(place)!.push(item)
  }
  for (const ev of era.events) add(ev.place, { kind: 'event', label: ev.title, focus: `event:${ev.id}` })
  for (const b of booksWrittenIn(eraId, dating)) add(b.place, { kind: 'book', label: b.name, focus: `book:${b.id}` })
  for (const w of writingsIn(eraId)) add(w.place, { kind: 'writing', label: w.title, focus: `writing:${w.id}` })
  for (const x of evidenceIn(eraId)) add(x.place, { kind: 'evidence', label: x.name, focus: `evidence:${x.id}` })
  const pins: Pin[] = [...m.entries()].map(([place, items]) => {
    const [x, y] = placeXY(place)!
    const kind = PRIORITY.find((k) => items.some((i) => i.kind === k))!
    return { place, name: places[place].name, x, y, items, kind }
  })
  // de-clutter labels: keep the busiest pins labelled, hide labels of near neighbours
  const { w } = eraBounds(pins, eraRoutes(eraId))
  const [nx, ny] = [w * 0.1, w * 0.04]
  const labelled: Pin[] = []
  const rank = (p: Pin) => p.items.length * 10 - PRIORITY.indexOf(p.kind)
  for (const p of [...pins].sort((a, b) => rank(b) - rank(a))) {
    if (labelled.some((q) => Math.abs(q.x - p.x) < nx && Math.abs(q.y - p.y) < ny)) p.minor = true
    else labelled.push(p)
  }
  return pins
}

export const eraRoutes = (eraId: string): Route[] => routes.filter((r) => r.era === eraId)

/** Bounding box (in projected units) framing an era's pins and routes. */
export function eraBounds(pins: Pin[], rs: Route[]) {
  const pts: [number, number][] = pins.map((p) => [p.x, p.y])
  for (const r of rs) for (const s of r.stops) {
    const p = placeXY(s)
    if (p) pts.push(p)
  }
  if (!pts.length) pts.push([7, 4])
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity]
  for (const [x, y] of pts) {
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y)
  }
  const w = Math.max(6, x1 - x0 + 4)
  const h = Math.max(4.5, y1 - y0 + 3.5)
  return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w, h }
}

export const PIN_COLOR: Record<PinKind, string> = {
  event: '#c0392b',
  book: '#d4a23c',
  writing: '#7f8fd0',
  evidence: '#3f9c7f',
}
export const PIN_LABEL: Record<PinKind, string> = {
  event: 'Event',
  book: 'Bible book written',
  writing: 'Ancient writing',
  evidence: 'Artifact found',
}
