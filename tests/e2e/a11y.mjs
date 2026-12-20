// axe-core accessibility audit of the main screens, both layouts, both themes, desktop and phone.
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import { BASE, launch, open, check, finish, wait } from './harness.mjs'

const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8')
const RULES = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice']

async function audit(p, label) {
  await p.addScriptTag({ content: axe })
  const v = await p.evaluate(async (tags) => (await window.axe.run(document, { runOnly: tags })).violations.map((x) => `${x.impact} ${x.id} ×${x.nodes.length}: ${x.nodes[0].target.join(' ')}`), RULES)
  check(`axe: ${label}`, v.length === 0, v.join(' | '))
}

const b = await launch()
for (const theme of ['light', 'dark']) {
  for (const layout of ['scroll', 'columns']) {
    const p = await open(b, { width: 1440, height: 900 }, { theme, layout, use3D: true })
    await p.goto(BASE + '#/era/apostolic'); await wait(p, 2500)
    await audit(p, `era, ${layout}, ${theme}`)
    await p.close()
  }
  const p = await open(b, { width: 390, height: 844 }, { theme })
  await p.goto(BASE + '#/era/judah'); await wait(p, 2500)
  await audit(p, `phone era, ${theme}`)
  await p.click('.more-btn'); await wait(p, 300)
  await audit(p, `phone menu, ${theme}`)
  await p.close()
}
const p = await open(b, { width: 1440, height: 900 })
for (const r of ['library', 'sources', 'kings', 'plan', 'kings?sel=k:hezekiah']) { await p.goto(BASE + '#/' + r); await wait(p, 1500); await audit(p, r) }
await p.goto(BASE + '#/era/apostolic'); await wait(p, 1500)
await p.locator('.scroll-text button.ref').first().click(); await wait(p, 1500)
await audit(p, 'reader')
await b.close()
finish()
