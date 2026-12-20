import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Dating } from './lib/data'
import type { Version } from './bible/loader'

export type StageMode = 'map' | 'river' | 'artifact'

const prefersReduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
function webglOk() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}
export const HAS_WEBGL = typeof document !== 'undefined' && webglOk()

export type Theme = 'system' | 'light' | 'dark'
/** 'scroll': each era as one reading path; 'columns': the three-pane overview. */
export type Layout = 'scroll' | 'columns'

interface Prefs {
  theme: Theme
  setTheme: (t: Theme) => void
  layout: Layout
  setLayout: (l: Layout) => void
  dating: Dating
  version: Version
  use3D: boolean
  tourDone: boolean
  setDating: (d: Dating) => void
  setVersion: (v: Version) => void
  setUse3D: (b: boolean) => void
  setTourDone: (b: boolean) => void
  /** reading-plan steps marked read (ids from lib/plan) */
  planDone: string[]
  setPlanStep: (id: string, done: boolean) => void
  resetPlan: () => void
}

export const usePrefs = create<Prefs>()(
  persist(
    (set) => ({
      theme: 'system',
      setTheme: (theme) => set({ theme }),
      layout: 'scroll',
      setLayout: (layout) => set({ layout }),
      dating: 'scholarly',
      version: 'web',
      use3D: HAS_WEBGL,
      tourDone: false,
      setDating: (dating) => set({ dating }),
      setVersion: (version) => set({ version }),
      setUse3D: (use3D) => set({ use3D }),
      setTourDone: (tourDone) => set({ tourDone }),
      planDone: [],
      setPlanStep: (id, done) => set((s) => ({ planDone: done ? [...new Set([...s.planDone, id])] : s.planDone.filter((x) => x !== id) })),
      resetPlan: () => set({ planDone: [] }),
    }),
    { name: 'scripture-timeline-prefs' },
  ),
)

/** Transient UI state (not persisted). */
/** Who last moved the playhead: the timeline dock, the reader's scrolling, or neither. */
export type YearFrom = 'dock' | 'scroll' | null

interface UI {
  year: number | null
  yearFrom: YearFrom
  /** A place the map should show and select (set by clicking a place name). */
  mapPlace: string | null
  stage: StageMode
  artifactId: string | null
  hoverPlace: string | null
  searchOpen: boolean
  tourStep: number | null
  setYear: (y: number | null, from?: YearFrom) => void
  setMapPlace: (p: string | null) => void
  setStage: (s: StageMode, artifactId?: string | null) => void
  setHoverPlace: (p: string | null) => void
  setSearchOpen: (b: boolean) => void
  setTourStep: (n: number | null) => void
}

export const useUI = create<UI>((set) => ({
  year: null,
  yearFrom: null,
  mapPlace: null,
  stage: 'map',
  artifactId: null,
  hoverPlace: null,
  searchOpen: false,
  tourStep: null,
  setYear: (year, yearFrom = null) => set({ year, yearFrom }),
  setMapPlace: (mapPlace) => set({ mapPlace }),
  setStage: (stage, artifactId = null) => set({ stage, artifactId }),
  setHoverPlace: (hoverPlace) => set({ hoverPlace }),
  setSearchOpen: (searchOpen) => set({ searchOpen }),
  setTourStep: (tourStep) => set({ tourStep }),
}))

export const reducedMotion = () => prefersReduced
