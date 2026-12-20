// Spot-check of 20 factual claims made in the data against the sources they cite.
// Each claim lists phrases that must ALL appear in the cited page for the claim to count as supported.
// Results are recorded in docs/SOURCES_AUDIT.md. Run: pnpm check:claims
const W = 'https://en.wikipedia.org/wiki/'
const claims: { item: string; claim: string; url: string; need: string[] }[] = [
  { item: 'evidence:merneptah', claim: 'Merneptah Stele names “Israel”, c. 1208 BC', url: W + 'Merneptah_Stele', need: ['israel', '1208'] },
  { item: 'evidence:teldan', claim: 'Tel Dan stele mentions the “House of David”, 9th c. BC', url: W + 'Tel_Dan_stele', need: ['house of david', '9th century'] },
  { item: 'evidence:taylor', claim: 'Sennacherib shut Hezekiah up “like a bird in a cage”', url: W + 'Taylor_prism', need: ['hezekiah', 'like a bird in a cage'] },
  { item: 'event:sennacherib', claim: 'Sennacherib claims 46 Judean towns captured', url: W + 'Taylor_prism', need: ['46'] },
  { item: 'evidence:siloam', claim: 'Siloam inscription commemorates Hezekiah’s tunnel', url: W + 'Siloam_inscription', need: ['hezekiah', 'tunnel'] },
  { item: 'evidence:ketef', claim: 'Ketef Hinnom amulets quote the Priestly Blessing (Num 6:24–26)', url: W + 'Ketef_Hinnom_scrolls', need: ['priestly blessing', 'numbers'] },
  { item: 'evidence:lachish-letters', claim: 'Lachish letters date from the Babylonian assault (Azekah signal)', url: W + 'Lachish_letters', need: ['azekah', 'nebuchadnezzar'] },
  { item: 'event:jerusalem-597', claim: 'Babylonian Chronicle dates Jerusalem’s fall to 2 Adar, 597 BC', url: W + 'Nebuchadnezzar_Chronicle', need: ['adar', '597'] },
  { item: 'evidence:pilate', claim: 'Pilate stone found at Caesarea names Pontius Pilate', url: W + 'Pilate_stone', need: ['caesarea', 'pilate', 'tiberieum'] },
  { item: 'evidence:gallio', claim: 'Delphi inscription names Gallio, dating him to c. AD 51–52', url: W + 'Delphi_Inscription', need: ['gallio', 'claudius', '52'] },
  { item: 'evidence:p52', claim: 'P52 is a fragment of John 18; its early date is debated (Nongbri)', url: W + 'Rylands_Library_Papyrus_P52', need: ['john 18', 'nongbri'] },
  { item: 'evidence:sinaiticus', claim: 'Codex Sinaiticus is a 4th-century complete NT', url: W + 'Codex_Sinaiticus', need: ['fourth-century', 'new testament'] },
  { item: 'event:nero', claim: 'Tacitus: Nero blamed the Christians for the fire', url: 'http://www.perseus.tufts.edu/hopper/text?doc=Perseus:text:1999.02.0078:book=15:chapter=44', need: ['nero', 'christians', 'pontius pilatus'] },
  { item: 'event:pliny', claim: 'Pliny reports Christians sing a hymn to Christ “as to a god”', url: 'http://www.earlychristianwritings.com/text/pliny.html', need: ['christ', 'as to a god'] },
  { item: 'event:athanasius', claim: 'Athanasius (367) lists the 27 NT books and recommends the Didache', url: 'https://www.newadvent.org/fathers/2806039.htm', need: ['revelation of john', 'teaching of the apostles', 'shepherd'] },
  { item: 'event:carthage', claim: 'Council of Carthage lists the canonical Scriptures (14 Pauline letters incl. Hebrews → 27 NT books)', url: 'https://www.newadvent.org/fathers/3816.htm', need: ['canonical', 'the epistles of paul , xiv', 'revelation of john'] },
  { item: 'event:milan', claim: 'Edict of Milan (313) grants toleration', url: W + 'Edict_of_Milan', need: ['313', 'constantine', 'licinius'] },
  { item: 'event:gutenberg', claim: 'Gutenberg printed the Bible in the 1450s', url: W + 'Johannes_Gutenberg', need: ['gutenberg bible', '1455'] },
  { item: 'event:tyndale', claim: 'Tyndale’s English NT (1526); executed 1536', url: W + 'William_Tyndale', need: ['1526', '1536', 'new testament'] },
  { item: 'event:kjv', claim: 'King James Version published 1611', url: W + 'King_James_Version', need: ['1611'] },
]

const norm = (s: string) =>
  s.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/g, ' ').replace(/&#8220;|&#8221;|&ldquo;|&rdquo;|&quot;|[“”]/g, '"').replace(/&#8217;|&rsquo;|[’]/g, "'")
    .toLowerCase().replace(/\s+/g, ' ')

const UA = 'Mozilla/5.0 (X11; Linux x86_64) scripture-timeline-claim-check'
const cache = new Map<string, string>()
let bad = 0
for (const c of claims) {
  try {
    if (!cache.has(c.url)) cache.set(c.url, norm(await (await fetch(c.url, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(25000) })).text()))
    const page = cache.get(c.url)!
    const missing = c.need.filter((n) => !page.includes(n))
    if (missing.length) bad++
    console.log(`${missing.length ? 'MISS' : 'OK  '}  ${c.item.padEnd(26)} ${c.claim}${missing.length ? `  [missing: ${missing.join(', ')}]` : ''}`)
  } catch (e) {
    bad++
    console.log(`ERR   ${c.item.padEnd(26)} ${c.url} (${(e as Error).message})`)
  }
}
console.log(`\n${claims.length} claims checked, ${bad} not supported by the fetched page`)
process.exit(bad ? 1 : 0)
