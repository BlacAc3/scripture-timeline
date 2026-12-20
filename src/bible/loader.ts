/**
 * Loads bundled public-domain Bible text (WEB, KJV) per book, with an in-memory cache.
 * NIV is copyrighted (Biblica) and is never bundled — see niv.ts.
 */
export type BundledVersion = 'web' | 'kjv'
export type Version = BundledVersion | 'niv'

export interface BookText {
  id: string
  name: string
  chapters: string[][]
}

const cache = new Map<string, Promise<BookText>>()

export function loadBook(version: BundledVersion, bookId: string): Promise<BookText> {
  const key = `${version}/${bookId}`
  let p = cache.get(key)
  if (!p) {
    p = fetch(`${import.meta.env.BASE_URL}bible/${version}/${bookId}.json`).then((r) => {
      if (!r.ok) throw new Error(`Could not load ${bookId} (${version})`)
      return r.json()
    })
    cache.set(key, p)
    p.catch(() => cache.delete(key))
  }
  return p
}

let allCache: Promise<BookText[]> | null = null
export function loadAll(version: BundledVersion = 'web'): Promise<BookText[]> {
  if (!allCache) allCache = fetch(`${import.meta.env.BASE_URL}bible/${version}/all.json`).then((r) => r.json())
  return allCache
}

export const VERSION_INFO: Record<Version, { label: string; full: string; license: string }> = {
  web: { label: 'WEB', full: 'World English Bible', license: 'Public domain' },
  kjv: { label: 'KJV', full: 'King James Version (1769 text)', license: 'Public domain (outside the UK)' },
  niv: { label: 'NIV', full: 'New International Version', license: '© Biblica, Inc. — displayed live via API.Bible, not stored' },
}
