/// <reference lib="webworker" />
import MiniSearch from 'minisearch'

interface BookText { id: string; name: string; chapters: string[][] }
let ms: MiniSearch<{ id: string; text: string }> | null = null
let building: Promise<void> | null = null
const texts = new Map<string, { ref: string; text: string }>()

async function build(url: string) {
  const all: BookText[] = await (await fetch(url)).json()
  ms = new MiniSearch({ fields: ['text'], idField: 'id', searchOptions: { prefix: true, fuzzy: 0.15, combineWith: 'AND' } })
  const docs: { id: string; text: string }[] = []
  for (const b of all)
    b.chapters.forEach((ch, c) =>
      ch.forEach((t, v) => {
        if (!t) return
        const id = `${b.id}.${c + 1}.${v + 1}`
        texts.set(id, { ref: `${b.id} ${c + 1}:${v + 1}`, text: t })
        docs.push({ id, text: t })
      }),
    )
  await ms.addAllAsync(docs, { chunkSize: 2000 })
  postMessage({ type: 'ready' })
}

onmessage = async (e: MessageEvent<{ type: 'init' | 'query'; url?: string; q?: string; seq?: number }>) => {
  const { type, url, q, seq } = e.data
  if (!building && url) building = build(url)
  if (type === 'init') return
  await building
  const hits = q && q.trim().length > 1 ? ms!.search(q).slice(0, 40) : []
  postMessage({ type: 'results', seq, total: q ? ms!.search(q).length : 0, hits: hits.map((h) => ({ ...texts.get(h.id as string)!, terms: h.terms })) })
}
