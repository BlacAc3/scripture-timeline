/** Years are astronomical-style integers: negative = BC, positive = AD (no year 0 used in display). */
export interface Range {
  from: number
  to: number
}

/**
 * How firmly a date or claim is established.
 * - attested: physically dated artifact or contemporary record
 * - consensus: broad scholarly agreement
 * - debated: serious scholars disagree; ranges shown
 * - traditional: church/synagogue tradition, not independently confirmable
 */
export type Confidence = 'attested' | 'consensus' | 'debated' | 'traditional'

export type SourceKind = 'primary' | 'reference' | 'museum' | 'scholarship'

export interface Source {
  id: string
  title: string
  author?: string
  publisher?: string
  url?: string
  kind: SourceKind
}

export interface Place {
  id: string
  name: string
  lat: number
  lng: number
}

export interface Era {
  id: string
  name: string
  range: Range
  color: string
  /** one-line plain-language framing */
  tagline: string
  summary: string
  place: string
  events: HistEvent[]
}

export interface HistEvent {
  id: string
  title: string
  date: Range
  confidence: Confidence
  text: string
  place?: string
  /** Scripture references, e.g. "2 Kgs 25:1-12" */
  refs: string[]
  sources: string[]
}

export type CanonSection =
  | 'Torah / Law'
  | 'History'
  | 'Wisdom & Poetry'
  | 'Major Prophets'
  | 'Minor Prophets'
  | 'Gospels & Acts'
  | 'Pauline Letters'
  | 'General Letters'
  | 'Apocalypse'

export interface Book {
  /** matches the bundled Bible file ids, e.g. "Gen", "1Cor" */
  id: string
  name: string
  testament: 'OT' | 'NT'
  section: CanonSection
  authorTraditional: string
  authorScholarly: string
  dateTraditional: Range
  dateScholarly: Range
  confidence: Confidence
  /** era in which (by scholarly dating) it reached written form */
  writtenEra: string
  /** eras whose events it narrates or addresses */
  describesEras: string[]
  place?: string
  audience: string
  origin: string
  keyChapters: { ref: string; note: string }[]
  sources: string[]
}

export interface Writing {
  id: string
  title: string
  author: string
  date: Range
  confidence: Confidence
  era: string
  place?: string
  kind: 'Church order' | 'Letter' | 'Apology' | 'Treatise' | 'History' | 'Canon list' | 'Roman/Jewish witness' | 'Creed / Council' | 'Translation'
  summary: string
  whyItMatters: string
  excerpt: { text: string; cite: string; translation: string }
  /** Scripture passages it quotes or echoes */
  refs: string[]
  sources: string[]
}

export interface Evidence {
  id: string
  name: string
  date: Range
  confidence: Confidence
  era: string
  place?: string
  model: 'stele' | 'cylinder' | 'prism' | 'scroll' | 'codex' | 'papyrus' | 'tablet' | 'inscription' | 'amulet'
  housedAt: string
  significance: string
  refs: string[]
  sources: string[]
}
