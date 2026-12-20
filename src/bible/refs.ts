import canonJson from './canon.json'

export interface CanonBook {
  id: string
  name: string
  testament: 'OT' | 'NT'
  verses: number[]
}

export const canon = canonJson as CanonBook[]
export const canonById = Object.fromEntries(canon.map((b) => [b.id, b])) as Record<string, CanonBook>

/** A parsed reference. `endChapter/endVerse` are inclusive. A whole chapter has verse 1..last. */
export interface Ref {
  book: string
  chapter: number
  verse?: number
  endChapter: number
  endVerse?: number
}

// Lookup table from many spellings to a canonical id ("1 Kgs", "1 Kings", "1kgs" all → "1Kgs").
const aliases = new Map<string, string>()
const norm = (s: string) => s.toLowerCase().replace(/[\s.]/g, '')
for (const b of canon) {
  aliases.set(norm(b.id), b.id)
  aliases.set(norm(b.name), b.id)
}
const extra: Record<string, string> = {
  psalm: 'Ps', psa: 'Ps', song: 'Song', songofsongs: 'Song', canticles: 'Song', ecc: 'Eccl', qoh: 'Eccl',
  mt: 'Matt', mk: 'Mark', lk: 'Luke', jn: 'John', rm: 'Rom', jas: 'Jas', james: 'Jas', rev: 'Rev', revelations: 'Rev',
  phm: 'Phlm', philemon: 'Phlm', jud: 'Judg', gn: 'Gen', ex: 'Exod', dt: 'Deut',
}
for (const [k, v] of Object.entries(extra)) aliases.set(k, v)

export function resolveBook(name: string): string | undefined {
  return aliases.get(norm(name))
}

const RE = /^\s*((?:[123]\s*)?[A-Za-z][A-Za-z .]*?)\s*(\d+)(?::(\d+))?(?:\s*[-–]\s*(\d+)(?::(\d+))?)?\s*$/

/** Parses "John 3:16", "Gen 11:31-12:9", "Ps 23", "1 Cor 15:3-8", "Isa 36:1-37:38". */
export function parseRef(input: string): Ref | null {
  const m = RE.exec(input)
  if (!m) return null
  const book = resolveBook(m[1])
  if (!book) return null
  const chapter = Number(m[2])
  const verse = m[3] ? Number(m[3]) : undefined
  let endChapter = chapter
  let endVerse = verse
  if (m[4]) {
    if (m[5]) {
      endChapter = Number(m[4])
      endVerse = Number(m[5])
    } else if (verse !== undefined) {
      endVerse = Number(m[4])
    } else {
      endChapter = Number(m[4]) // "Gen 1-3"
    }
  }
  return { book, chapter, verse, endChapter, endVerse }
}

/** True if the reference exists in the canon (KJV versification). */
export function refExists(r: Ref): boolean {
  const b = canonById[r.book]
  if (!b) return false
  const ok = (c: number, v?: number) => c >= 1 && c <= b.verses.length && (v === undefined || (v >= 1 && v <= b.verses[c - 1]))
  return ok(r.chapter, r.verse) && ok(r.endChapter, r.endVerse) && (r.endChapter > r.chapter || (r.endVerse ?? 999) >= (r.verse ?? 0))
}

export function formatRef(r: Ref): string {
  const name = canonById[r.book]?.name ?? r.book
  let s = `${name} ${r.chapter}`
  if (r.verse) s += `:${r.verse}`
  if (r.endChapter !== r.chapter) s += `–${r.endChapter}${r.endVerse ? ':' + r.endVerse : ''}`
  else if (r.endVerse && r.endVerse !== r.verse) s += `–${r.endVerse}`
  return s
}

/** Is verse (c, v) inside the reference range? */
export function inRef(r: Ref, c: number, v: number): boolean {
  const start = r.chapter * 1000 + (r.verse ?? 1)
  const end = r.endChapter * 1000 + (r.endVerse ?? 999)
  const x = c * 1000 + v
  return x >= start && x <= end
}
