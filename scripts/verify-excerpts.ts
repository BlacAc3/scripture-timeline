// Checks that every quoted excerpt in src/data/writings.ts really appears in the
// public-domain translation it cites (the writing's first source URL).
// Each excerpt is split into 8-word windows; a window "matches" if it occurs in the page text.
// Run: pnpm check:excerpts
import { writings } from '../src/data/writings'
import { sources } from '../src/data/sources'

const norm = (s: string) =>
  s
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#8217;|&#8216;|&rsquo;|&lsquo;|[‘’]/g, "'")
    .replace(/&#8220;|&#8221;|&ldquo;|&rdquo;|&quot;|[“”]/g, '"')
    .replace(/&[a-z]+;|&#\d+;/g, ' ')
    .toLowerCase()
    .replace(/[^a-z0-9' ]+/g, ' ')
    .replace(/\s+/g, ' ')

const UA = 'Mozilla/5.0 (X11; Linux x86_64) scripture-timeline-excerpt-check'
let fails = 0
for (const w of writings) {
  const src = sources[w.sources[0]]
  if (!src?.url) {
    console.log(`SKIP  ${w.id.padEnd(16)} first source has no URL`)
    continue
  }
  try {
    const page = norm(await (await fetch(src.url, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(25000) })).text())
    const words = norm(w.excerpt.text).trim().split(' ')
    const wins: string[] = []
    for (let i = 0; i + 8 <= words.length; i += 4) wins.push(words.slice(i, i + 8).join(' '))
    if (!wins.length) wins.push(words.join(' '))
    const hit = wins.filter((x) => page.includes(x)).length
    const ok = hit / wins.length >= 0.8
    if (!ok) fails++
    console.log(`${ok ? 'OK  ' : 'MISS'}  ${w.id.padEnd(16)} ${hit}/${wins.length} windows  ${w.excerpt.cite}  ←  ${src.url}`)
  } catch (e) {
    fails++
    console.log(`ERR   ${w.id.padEnd(16)} ${src.url} (${(e as Error).message})`)
  }
}
console.log(`\n${writings.length} excerpts checked, ${fails} not confirmed`)
process.exit(fails ? 1 : 0)
