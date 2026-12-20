import { lazy, Suspense, useEffect } from 'react'
import { Navigate, Route, Routes, useLocation, useParams, useSearchParams } from 'react-router'
import { AnimatePresence } from 'motion/react'
import { TopBar } from './components/TopBar'
import { TimelineDock } from './components/TimelineDock'
import { Reader } from './components/Reader'
import { SearchDialog } from './components/SearchDialog'
import { Tour } from './components/Tour'
import EraView from './components/EraView'
import { usePrefs, useUI } from './store'

const Library = lazy(() => import('./components/Library'))
const SourcesPage = lazy(() => import('./components/SourcesPage'))
const Kings = lazy(() => import('./components/Kings'))
const Plan = lazy(() => import('./components/Plan'))

/** /read/John/3/16 → the reader drawer over the passage's era */
function ReadRedirect() {
  const { book = 'Gen', ch = '1', v } = useParams()
  return <Navigate to={`/era/apostolic?read=${encodeURIComponent(`${book} ${ch}${v ? ':' + v : ''}`)}`} replace />
}

export default function App() {
  const [params] = useSearchParams()
  const read = params.get('read')
  const loc = useLocation()
  const searchOpen = useUI((s) => s.searchOpen)
  const setSearchOpen = useUI((s) => s.setSearchOpen)
  const tourDone = usePrefs((s) => s.tourDone)
  const theme = usePrefs((s) => s.theme)
  // Resolve "system" against the OS setting and keep it in step if that changes.
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      document.documentElement.dataset.theme = theme === 'system' ? (mq.matches ? 'dark' : 'light') : theme
    }
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [theme])
  const setTourStep = useUI((s) => s.setTourStep)

  // global shortcuts: Ctrl/Cmd+K or "/" opens search
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest('input, textarea, select')
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [setSearchOpen])

  // first visit: guided tour once the timeline is on screen
  useEffect(() => {
    if (!tourDone && loc.pathname.startsWith('/era/')) {
      const t = setTimeout(() => setTourStep(0), 900)
      return () => clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="app">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <TopBar />
      <main id="main" className="main">
        <Suspense fallback={<div className="page-loading" />}>
          <Routes>
            <Route path="/" element={<Navigate to="/era/patriarchs" replace />} />
            <Route path="/era/:eraId" element={<EraView />} />
            <Route path="/library" element={<Library />} />
            <Route path="/sources" element={<SourcesPage />} />
            <Route path="/kings" element={<Kings />} />
            <Route path="/plan" element={<Plan />} />
            <Route path="/read/:book/:ch/:v?" element={<ReadRedirect />} />
            <Route path="*" element={<Navigate to="/era/patriarchs" replace />} />
          </Routes>
        </Suspense>
      </main>
      <TimelineDock />
      <AnimatePresence>{read && <Reader key="reader" refStr={read} />}</AnimatePresence>
      <AnimatePresence>{searchOpen && <SearchDialog key="search" />}</AnimatePresence>
      <Tour />
    </div>
  )
}
