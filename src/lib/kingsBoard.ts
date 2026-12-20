import { rulers, prophets, anchors, reign, type Ruler, type Prophet, type Anchor } from '../data/kings'
import type { Dating } from './data'

/**
 * Lays the kings out as a ledger, the way Kings itself tells them: one row per accession,
 * in date order, with the two kingdoms side by side. A reign runs from its own row to the row
 * where its successor comes to the throne. Rows are pure layout and carry no claims.
 */
export interface Row {
  year: number
  rulers: Ruler[]
  anchors: Anchor[]
  /** the kingdom's end, for the last row of each lane */
  end?: { kingdom: 'israel' | 'judah'; text: string }
  /** years until the next row (0 for the last) */
  gap: number
}
export interface Span {
  ruler: Ruler
  start: number
  /** exclusive */
  end: number
  /** years this reign overlaps its predecessor's, under this dating (a co-regency) */
  overlap: number
}
export interface PSpan {
  prophet: Prophet
  start: number
  end: number
  track: number
}
export interface Board {
  rows: Row[]
  spans: Span[]
  prophets: { israel: PSpan[]; judah: PSpan[] }
  tracks: { israel: number; judah: number }
}

const ENDS = [
  { year: -722, kingdom: 'israel' as const, text: 'Samaria falls to Assyria (2 Kgs 17:5-6)' },
  { year: -586, kingdom: 'judah' as const, text: 'Jerusalem falls to Babylon (2 Kgs 25:8-10)' },
]

const lanesOf = (k: Ruler['kingdom']) => (k === 'united' ? ['israel', 'judah'] : [k])

export function buildBoard(dating: Dating): Board {
  type Ev = { year: number; order: number; ruler?: Ruler; anchor?: Anchor; end?: (typeof ENDS)[number] }
  const evs: Ev[] = [
    ...rulers.map((r, i) => ({ year: reign(r, dating).from, order: i, ruler: r })),
    ...anchors.map((a, i) => ({ year: a.year, order: 1000 + i, anchor: a })),
    ...ENDS.map((e, i) => ({ year: e.year, order: 2000 + i, end: e })),
  ].sort((a, b) => a.year - b.year || a.order - b.order)

  const rows: Row[] = []
  const rowOf = new Map<string, number>()
  for (const ev of evs) {
    let row = rows[rows.length - 1]
    const lanes = ev.ruler ? lanesOf(ev.ruler.kingdom) : ev.end ? [ev.end.kingdom] : []
    const taken = row && row.year === ev.year && (lanes.some((l) => row.rulers.some((r) => lanesOf(r.kingdom).includes(l))) || (row.end && lanes.includes(row.end.kingdom)))
    if (!row || row.year !== ev.year || taken) {
      row = { year: ev.year, rulers: [], anchors: [], gap: 0 }
      rows.push(row)
    }
    if (ev.ruler) {
      row.rulers.push(ev.ruler)
      rowOf.set(ev.ruler.id, rows.length - 1)
    } else if (ev.anchor) row.anchors.push(ev.anchor)
    else if (ev.end) {
      row.end = ev.end
      rowOf.set(`end:${ev.end.kingdom}`, rows.length - 1)
    }
  }
  rows.forEach((r, i) => (r.gap = rows[i + 1] ? rows[i + 1].year - r.year : 0))

  // each lane's succession; the united kings head both lanes
  const spans: Span[] = []
  const united = rulers.filter((r) => r.kingdom === 'united')
  united.forEach((r, i) => {
    const next = united[i + 1] ?? rulers.find((x) => x.kingdom === 'judah')!
    spans.push({ ruler: r, start: rowOf.get(r.id)!, end: rowOf.get(next.id)!, overlap: 0 })
  })
  for (const k of ['israel', 'judah'] as const) {
    const lane = rulers.filter((r) => r.kingdom === k)
    lane.forEach((r, i) => {
      const next = lane[i + 1]
      const prev = lane[i - 1]
      const overlap = prev ? Math.max(0, reign(prev, dating).to - reign(r, dating).from) : 0
      spans.push({ ruler: r, start: rowOf.get(r.id)!, end: next ? rowOf.get(next.id)! : rowOf.get(`end:${k}`)!, overlap })
    })
  }

  // prophets: from the accession row of the first king named to the row after the last king's reign
  const spanOf = new Map(spans.map((s) => [s.ruler.id, s]))
  const place = (k: 'israel' | 'judah') => {
    const out: PSpan[] = []
    const lastEnd: number[] = []
    const placed = prophets
      .filter((x) => x.kingdom === k)
      .map((p) => {
        const ss = p.under.map((id) => spanOf.get(id)!)
        return { p, start: Math.min(...ss.map((s) => s.start)), end: Math.max(...ss.map((s) => s.end)) }
      })
      .sort((a, b) => a.start - b.start)
    for (const { p, start, end } of placed) {
      let track = lastEnd.findIndex((e) => e <= start)
      if (track < 0) track = lastEnd.length
      lastEnd[track] = end
      out.push({ prophet: p, start, end, track })
    }
    return { out, n: lastEnd.length }
  }
  const pi = place('israel')
  const pj = place('judah')
  return { rows, spans, prophets: { israel: pi.out, judah: pj.out }, tracks: { israel: pi.n, judah: pj.n } }
}
