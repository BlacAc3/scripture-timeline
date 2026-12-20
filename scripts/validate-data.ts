/**
 * Data integrity gate (runs before every build):
 *  - every event/book/writing/evidence item cites ≥1 source, and every source id exists
 *  - every Scripture reference parses and exists in the canon
 *  - all era/place ids resolve, no inverted date ranges, eras are contiguous
 */
import { eras } from '../src/data/eras.ts'
import { books } from '../src/data/books.ts'
import { writings } from '../src/data/writings.ts'
import { evidence } from '../src/data/evidence.ts'
import { sources } from '../src/data/sources.ts'
import { places } from '../src/data/places.ts'
import { parseRef, refExists, canon } from '../src/bible/refs.ts'

const errors: string[] = []
const err = (m: string) => errors.push(m)
const eraIds = new Set(eras.map((e) => e.id))
const used = new Set<string>()

function checkSources(where: string, ids: string[]) {
  if (!ids.length) err(`${where}: no sources`)
  for (const s of ids) (sources[s] ? used.add(s) : err(`${where}: unknown source "${s}"`))
}
function checkRefs(where: string, refs: string[]) {
  for (const r of refs) {
    const p = parseRef(r)
    if (!p) err(`${where}: cannot parse ref "${r}"`)
    else if (!refExists(p)) err(`${where}: ref "${r}" does not exist in canon`)
  }
}
function checkRange(where: string, r: { from: number; to: number }) {
  if (r.from > r.to) err(`${where}: inverted range ${r.from}..${r.to}`)
}
function checkPlace(where: string, p?: string) {
  if (p && !places[p]) err(`${where}: unknown place "${p}"`)
}

eras.forEach((e, i) => {
  checkRange(`era ${e.id}`, e.range)
  checkPlace(`era ${e.id}`, e.place)
  if (i > 0 && eras[i - 1].range.to !== e.range.from) err(`era ${e.id}: not contiguous with ${eras[i - 1].id}`)
  for (const ev of e.events) {
    const w = `event ${e.id}/${ev.id}`
    checkRange(w, ev.date); checkPlace(w, ev.place); checkSources(w, ev.sources); checkRefs(w, ev.refs)
  }
})

if (books.length !== 66) err(`books: expected 66, got ${books.length}`)
const canonIds = new Set(canon.map((b) => b.id))
for (const b of books) {
  const w = `book ${b.id}`
  if (!canonIds.has(b.id)) err(`${w}: id not in canon`)
  checkRange(`${w} traditional`, b.dateTraditional); checkRange(`${w} scholarly`, b.dateScholarly)
  if (!eraIds.has(b.writtenEra)) err(`${w}: unknown writtenEra ${b.writtenEra}`)
  for (const d of b.describesEras) if (!eraIds.has(d)) err(`${w}: unknown describesEra ${d}`)
  checkPlace(w, b.place); checkSources(w, b.sources); checkRefs(w, b.keyChapters.map((k) => k.ref))
}
for (const x of writings) {
  const w = `writing ${x.id}`
  checkRange(w, x.date); checkPlace(w, x.place); checkSources(w, x.sources); checkRefs(w, x.refs)
  if (!eraIds.has(x.era)) err(`${w}: unknown era ${x.era}`)
  if (!x.excerpt.text || !x.excerpt.cite) err(`${w}: missing excerpt/citation`)
}
for (const x of evidence) {
  const w = `evidence ${x.id}`
  checkRange(w, x.date); checkPlace(w, x.place); checkSources(w, x.sources); checkRefs(w, x.refs)
  if (!eraIds.has(x.era)) err(`${w}: unknown era ${x.era}`)
}
for (const s of Object.values(sources)) {
  if (s.url && !/^https?:\/\//.test(s.url)) err(`source ${s.id}: bad url`)
}
const unused = Object.keys(sources).filter((s) => !used.has(s))

const nEvents = eras.reduce((n, e) => n + e.events.length, 0)
console.log(`eras ${eras.length} · events ${nEvents} · books ${books.length} · writings ${writings.length} · evidence ${evidence.length} · sources ${Object.keys(sources).length} (${unused.length} uncited${unused.length ? ': ' + unused.join(', ') : ''})`)
if (errors.length) {
  console.error(`\n✗ ${errors.length} problem(s):\n  ` + errors.join('\n  '))
  process.exit(1)
}
console.log('✓ data valid')
