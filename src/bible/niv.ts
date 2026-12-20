/**
 * NIV access. The NIV is © Biblica, Inc. and may NOT be bundled or bulk-cached.
 * If you have an API.Bible key that is licensed for the NIV, set in `.env.local`:
 *   VITE_APIBIBLE_KEY=...        your API.Bible key
 *   VITE_APIBIBLE_NIV_ID=...     the Bible id for the NIV shown in your API.Bible dashboard
 *   VITE_APIBIBLE_BASE=...       optional, defaults to https://api.scripture.api.bible/v1
 * The text is then fetched one chapter at a time and shown with the required attribution.
 * Without a key, the reader offers a deep link to the passage on BibleGateway instead.
 */
const KEY = import.meta.env.VITE_APIBIBLE_KEY as string | undefined
const NIV_ID = import.meta.env.VITE_APIBIBLE_NIV_ID as string | undefined
const BASE = (import.meta.env.VITE_APIBIBLE_BASE as string | undefined) ?? 'https://api.scripture.api.bible/v1'

export const nivAvailable = Boolean(KEY && NIV_ID)

// Our ids → USFM book codes used by API.Bible
const USFM: Record<string, string> = {
  Gen: 'GEN', Exod: 'EXO', Lev: 'LEV', Num: 'NUM', Deut: 'DEU', Josh: 'JOS', Judg: 'JDG', Ruth: 'RUT', '1Sam': '1SA', '2Sam': '2SA',
  '1Kgs': '1KI', '2Kgs': '2KI', '1Chr': '1CH', '2Chr': '2CH', Ezra: 'EZR', Neh: 'NEH', Esth: 'EST', Job: 'JOB', Ps: 'PSA', Prov: 'PRO',
  Eccl: 'ECC', Song: 'SNG', Isa: 'ISA', Jer: 'JER', Lam: 'LAM', Ezek: 'EZK', Dan: 'DAN', Hos: 'HOS', Joel: 'JOL', Amos: 'AMO',
  Obad: 'OBA', Jonah: 'JON', Mic: 'MIC', Nah: 'NAM', Hab: 'HAB', Zeph: 'ZEP', Hag: 'HAG', Zech: 'ZEC', Mal: 'MAL', Matt: 'MAT',
  Mark: 'MRK', Luke: 'LUK', John: 'JHN', Acts: 'ACT', Rom: 'ROM', '1Cor': '1CO', '2Cor': '2CO', Gal: 'GAL', Eph: 'EPH', Phil: 'PHP',
  Col: 'COL', '1Thess': '1TH', '2Thess': '2TH', '1Tim': '1TI', '2Tim': '2TI', Titus: 'TIT', Phlm: 'PHM', Heb: 'HEB', Jas: 'JAS',
  '1Pet': '1PE', '2Pet': '2PE', '1John': '1JN', '2John': '2JN', '3John': '3JN', Jude: 'JUD', Rev: 'REV',
}

/** Returns verses of a chapter as [verseNumber, text][] (not cached beyond the session, per licence). */
export async function loadNivChapter(bookId: string, chapter: number): Promise<[number, string][]> {
  if (!nivAvailable) throw new Error('NIV not configured')
  const url = `${BASE}/bibles/${NIV_ID}/chapters/${USFM[bookId]}.${chapter}?content-type=text&include-verse-numbers=true&include-titles=false&include-notes=false`
  const r = await fetch(url, { headers: { 'api-key': KEY! } })
  if (!r.ok) throw new Error(`API.Bible returned ${r.status}`)
  const { data } = await r.json()
  // text form looks like "[1] In the beginning... [2] Now the earth..."
  const out: [number, string][] = []
  const re = /\[(\d+)\]\s*([^[]*)/g
  let m: RegExpExecArray | null
  while ((m = re.exec(data.content as string))) out.push([Number(m[1]), m[2].trim()])
  return out
}

export function bibleGatewayUrl(bookName: string, chapter: number, verse?: number) {
  const q = `${bookName} ${chapter}${verse ? ':' + verse : ''}`
  return `https://www.biblegateway.com/passage/?search=${encodeURIComponent(q)}&version=NIV`
}
