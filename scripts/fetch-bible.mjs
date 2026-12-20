// Downloads the public-domain KJV and WEB texts from midvash/bible-data
// and splits them into compact per-book JSON files under public/bible/<version>/.
// Each book file looks like { "id": "Gen", "name": "Genesis", "chapters": [["v1", "v2", ...], ...] }.
// A whole-Bible file (all.json) is also written, for full-text search.
import { mkdir, writeFile } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const SRC = 'https://raw.githubusercontent.com/midvash/bible-data/main/versions/en'
const VERSIONS = ['web', 'kjv']

for (const v of VERSIONS) {
  const res = await fetch(`${SRC}/${v}/${v}.json`)
  if (!res.ok) throw new Error(`fetch ${v}: ${res.status}`)
  const data = await res.json()
  if (data.license !== 'public-domain') throw new Error(`${v} is not marked public-domain`)
  const outDir = join(root, 'public', 'bible', v)
  await mkdir(outDir, { recursive: true })
  await mkdir(join(root, 'src', 'bible'), { recursive: true })
  const all = []
  let verses = 0
  for (const b of data.books) {
    // Verse numbers can skip (e.g. WEB omits some verses); index by number so refs stay correct.
    const chapters = b.chapters.map((c) => {
      const arr = []
      for (const vs of c.verses) {
        arr[vs.number - 1] = vs.text.trim()
        verses++
      }
      return Array.from(arr, (t) => t ?? '')
    })
    const book = { id: b.book, name: b.englishName, chapters }
    all.push(book)
    await writeFile(join(outDir, `${b.book}.json`), JSON.stringify(book))
  }
  await writeFile(join(outDir, 'all.json'), JSON.stringify(all))
  console.log(`${v}: ${data.books.length} books, ${verses} verses -> ${outDir}`)
  if (v === 'kjv') {
    // canon index: id, name, testament, verse counts per chapter (KJV versification)
    const canon = all.map((b, i) => ({ id: b.id, name: b.name, testament: i < 39 ? 'OT' : 'NT', verses: b.chapters.map((c) => c.length) }))
    await writeFile(join(root, 'src', 'bible', 'canon.json'), JSON.stringify(canon))
  }
}
