// The main reading flows, in both era layouts, on a desktop and a phone.
import { BASE, launch, open, check, finish, wait } from './harness.mjs'

const b = await launch()
const era = BASE + '#/era/apostolic'

// ---- one scroll, desktop ----
let p = await open(b, { width: 1440, height: 900 })
await p.goto(era + '?focus=book:Rev'); await wait(p, 2000)
check('a deep link opens its note', await p.evaluate(() => document.querySelector('#book-Rev')?.classList.contains('is-open')))

await p.goto(era); await wait(p, 1500)
const y0 = await p.textContent('.dock-year')
await p.evaluate(() => document.querySelector('[data-id="nero"]').scrollIntoView({ block: 'start' })); await wait(p, 900)
const y1 = await p.textContent('.dock-year')
check('reading moves the timeline year', y0 !== y1, `${y0} → ${y1}`)

await p.evaluate(() => { const s = document.querySelector('.era-scroll'); s.scrollTop = s.scrollHeight }); await wait(p, 900)
const last = await p.evaluate(() => document.querySelector('.scroll-event:last-of-type')?.classList.contains('is-now'))
check('reaching the end makes the last event current', last)

await p.evaluate(() => document.querySelector('.era-scroll').scrollTo({ top: 0 })); await wait(p, 600)
const note = p.locator('.scroll-notes .card-note .card-head').first()
await note.click(); await wait(p, 500)
check('a margin note opens in place', (await note.getAttribute('aria-expanded')) === 'true')

await p.locator('.scroll-meta .place-link').nth(2).click(); await wait(p, 1200)
const stageTop = await p.evaluate(() => document.querySelector('.scroll-stage').getBoundingClientRect().top)
check('a place name scrolls back to the map', Math.abs(stageTop) < 200, `stage top ${Math.round(stageTop)}`)
check('…and offers a way back', (await p.locator('.stage-return').count()) === 1)
await p.click('.stage-return'); await wait(p, 1200)
check('…which returns to the event', await p.evaluate(() => document.activeElement?.classList.contains('place-link')))

await p.click('.index-item >> text=1 Clement'); await wait(p, 900)
check('the index opens a note', await p.evaluate(() => !!document.querySelector('[id^="writing-"].is-open')))

// dragging the timeline within the era scrolls the page to that moment
const before = await p.evaluate(() => document.querySelector('.era-scroll').scrollTop)
await p.focus('.tl-slider')
for (let i = 0; i < 2; i++) await p.keyboard.press('Shift+ArrowLeft')
await wait(p, 1200)
const after = await p.evaluate(() => document.querySelector('.era-scroll').scrollTop)
check('the timeline moves the page', before !== after, `${before} → ${after}`)
const dockH = await p.evaluate(() => document.querySelector('.dock-panel').getBoundingClientRect().height)
check('the dock grows while in use', dockH > 80, `${Math.round(dockH)}px`)

await p.click('.threshold-next'); await wait(p, 1200)
check('Shift+arrow keeps the era', p.url().endsWith('/era/apostolic'), p.url())
await p.evaluate(() => { const s = document.querySelector('.era-scroll'); s.scrollTop = s.scrollHeight }); await wait(p, 600)
await p.click('.threshold-next'); await wait(p, 1200)
check('the threshold opens the next era at its top', !p.url().endsWith('/era/apostolic') && (await p.evaluate(() => document.querySelector('.era-scroll').scrollTop)) === 0, p.url())

await p.click('button[aria-label="Show the era as three columns"]'); await wait(p, 900)
check('the switch shows three columns', (await p.locator('.era-view').count()) === 1 && (await p.locator('.era-scroll').count()) === 0)
await p.click('button[aria-label="Show the era as one scroll"]'); await wait(p, 900)
check('…and switches back', (await p.locator('.era-scroll').count()) === 1)

// search and the reader
await p.keyboard.press('Control+k'); await wait(p, 400)
await p.keyboard.type('Gallio'); await wait(p, 1500)
check('search finds Gallio', (await p.locator('[role=option], .search-result').count()) > 0)
await p.keyboard.press('Escape'); await wait(p, 400)
await p.goto(era); await wait(p, 1500)
await p.locator('.scroll-text button.ref').first().click(); await wait(p, 1500)
check('a reference opens the reader', await p.evaluate(() => (document.querySelector('.reader-body')?.textContent.length ?? 0) > 200), p.url())
check('no console errors (desktop)', p.errors.length === 0, p.errors.slice(0, 2).join(' | '))
await p.close()

// ---- three columns, desktop ----
p = await open(b, { width: 1440, height: 900 }, { layout: 'columns' })
await p.goto(era); await wait(p, 1500)
check('three columns render', (await p.locator('.col-left').count()) === 1)
await p.locator('.col-right .card-head').first().click(); await wait(p, 500)
check('a column card opens', (await p.locator('.col-right .card.is-open').count()) === 1)
check('no console errors (columns)', p.errors.length === 0, p.errors.slice(0, 2).join(' | '))
await p.close()

// ---- kings and the reading plan ----
p = await open(b, { width: 1440, height: 900 })
await p.goto(BASE + '#/kings'); await wait(p, 1500)
await p.click('.kb-reign:has-text("Hezekiah")'); await wait(p, 300)
check('choosing a reign shows its details', (await p.textContent('.kings-detail h2'))?.includes('Hezekiah'))
check("the choice is in the address", decodeURIComponent(p.url()).includes("sel=k:hezekiah"), p.url())
const sch = await p.textContent('.kb-reign:has-text("Ahaz")')
await p.click('.kings-dating .seg-btn:has-text("Thiele")'); await wait(p, 300)
const tra = await p.textContent('.kb-reign:has-text("Ahaz")')
check('the chronology switch changes the dates', sch !== tra, `${sch} → ${tra}`)
await p.goto(BASE + '#/plan'); await wait(p, 1200)
await p.click('.plan-check >> nth=0'); await wait(p, 200)
const saved = await p.evaluate(() => JSON.parse(localStorage.getItem('scripture-timeline-prefs')).state.planDone)
check('marking a step read is saved', saved.length === 1, JSON.stringify(saved))
await p.click('.plan-progress .btn-primary'); await wait(p, 1500)
check('Continue opens the next step in the reader', (await p.textContent('.reader-plan'))?.includes('step 2 of'))
const h0 = await p.textContent('.reader h2')
await p.click('.reader-plan .btn-primary'); await wait(p, 1200)
check('the plan bar moves the reader on', (await p.textContent('.reader h2')) !== h0)
check('no console errors (kings, plan)', p.errors.length === 0, p.errors.slice(0, 2).join(' | '))
await p.close()

// ---- phone ----
p = await open(b, { width: 390, height: 844 })
await p.goto(era); await wait(p, 1800)
const barH = await p.evaluate(() => document.querySelector('.topbar').getBoundingClientRect().height)
check('the phone top bar is one row', barH <= 64, `${Math.round(barH)}px`)
await p.click('.more-btn'); await wait(p, 300)
check('the settings menu opens', await p.isVisible('#topbar-more .seg'))
await p.keyboard.press('Escape'); await wait(p, 300)
check('Escape closes it and returns focus', !(await p.isVisible('#topbar-more .seg')) && (await p.evaluate(() => document.activeElement?.classList.contains('more-btn'))))
check('no horizontal overflow on a phone', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
check('no console errors (phone)', p.errors.length === 0, p.errors.slice(0, 2).join(' | '))

await b.close()
finish()
