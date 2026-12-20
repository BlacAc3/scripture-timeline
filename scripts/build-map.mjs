// Crops Natural Earth 50m land (public domain, via world-atlas) to the biblical world
// and writes a compact ring list to src/map/land.json. Run: pnpm build:map
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { feature } from 'topojson-client'
const require = createRequire(import.meta.url)
const topo = JSON.parse(await readFile(require.resolve('world-atlas/land-50m.json'), 'utf8'))
const land = feature(topo, topo.objects.land)
const BBOX = { w: -12, e: 62, s: 18, n: 56 }
const rings = []
for (const f of land.features) {
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates
  for (const poly of polys) {
    const outer = poly[0]
    let [w, e, s, n] = [180, -180, 90, -90]
    for (const [x, y] of outer) { w = Math.min(w, x); e = Math.max(e, x); s = Math.min(s, y); n = Math.max(n, y) }
    if (e < BBOX.w || w > BBOX.e || n < BBOX.s || s > BBOX.n) continue
    if ((e - w) * (n - s) < 0.02) continue // drop specks
    // clamp to a padded bbox so huge continents stay small
    const pad = 6
    rings.push(outer.map(([x, y]) => [
      +Math.min(BBOX.e + pad, Math.max(BBOX.w - pad, x)).toFixed(2),
      +Math.min(BBOX.n + pad, Math.max(BBOX.s - pad, y)).toFixed(2),
    ]).filter((p, i, a) => i === 0 || p[0] !== a[i - 1][0] || p[1] !== a[i - 1][1]))
  }
}
await mkdir('src/map', { recursive: true })
await writeFile('src/map/land.json', JSON.stringify({ bbox: BBOX, rings }))
console.log(`${rings.length} rings, ${rings.reduce((n, r) => n + r.length, 0)} points`)
