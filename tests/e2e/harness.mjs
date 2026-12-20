// Shared set-up for the browser tests. They drive a running dev server:
//   pnpm dev            (in one terminal)
//   pnpm test:e2e       (in another)
// BASE_URL defaults to http://localhost:5173/; CHROMIUM to /usr/bin/chromium.
import { chromium } from 'playwright-core'

export const BASE = (process.env.BASE_URL || 'http://localhost:5173/').replace(/\/?$/, '/')
const exe = process.env.CHROMIUM || '/usr/bin/chromium'

export async function launch() {
  try {
    await fetch(BASE)
  } catch {
    console.error(`No app at ${BASE}. Start it with "pnpm dev", or set BASE_URL to where it runs.`)
    process.exit(2)
  }
  return chromium.launch({ executablePath: exe, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
}

/** A page whose saved preferences skip the tour; `o` overrides any of them. */
export async function open(browser, viewport, o = {}) {
  const p = await browser.newPage({ viewport })
  const prefs = { state: { tourDone: true, dating: 'scholarly', version: 'web', use3D: false, theme: 'light', layout: 'scroll', ...o }, version: 0 }
  await p.addInitScript((s) => localStorage.setItem('scripture-timeline-prefs', s), JSON.stringify(prefs))
  p.errors = []
  p.on('pageerror', (e) => p.errors.push(e.message))
  p.on('console', (m) => m.type() === 'error' && p.errors.push(m.text()))
  return p
}

let failed = 0
/** Records one check and prints it; the process exits non-zero at the end if any failed. */
export function check(name, ok, detail = '') {
  if (!ok) failed++
  console.log(`${ok ? '✔' : '✘'} ${name}${detail ? `  (${detail})` : ''}`)
}
export function finish() {
  console.log(failed ? `\n${failed} check(s) failed` : '\nall checks passed')
  process.exitCode = failed ? 1 : 0
}
export const wait = (p, ms) => p.waitForTimeout(ms)
