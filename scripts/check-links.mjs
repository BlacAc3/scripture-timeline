// Verifies that every URL in src/data/sources.ts resolves (HTTP < 400).
// Some sites (e.g. Britannica) block automated clients with 403; those are reported as "blocked", not failures.
import { readFile } from 'node:fs/promises'
const src = await readFile(new URL('../src/data/sources.ts', import.meta.url), 'utf8')
const entries = [...src.matchAll(/id: '([^']+)'[^\n]*?url: '([^']+)'/g)].map((m) => ({ id: m[1], url: m[2] }))
const UA = 'Mozilla/5.0 (X11; Linux x86_64) scripture-timeline-linkcheck'
let bad = 0
// at most 6 requests in flight, so no single site gets hammered
const queue = [...entries]
async function check({ id, url }) {
  try {
    const r = await fetch(url, { redirect: 'follow', headers: { 'user-agent': UA }, signal: AbortSignal.timeout(20000) })
    const tag = r.status < 400 ? 'ok     ' : r.status === 403 || r.status === 429 ? 'blocked' : 'FAIL   '
    if (tag.startsWith('FAIL')) bad++
    console.log(`${tag} ${r.status} ${id.padEnd(22)} ${url}`)
  } catch (e) { bad++; console.log(`FAIL    ERR ${id.padEnd(22)} ${url} (${e.message})`) }
}
await Promise.all(Array.from({ length: 6 }, async () => {
  while (queue.length) await check(queue.shift())
}))
console.log(`\n${entries.length} links checked, ${bad} failing`)
process.exit(bad ? 1 : 0)
