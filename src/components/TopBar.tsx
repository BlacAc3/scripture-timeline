import { useEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import { Search, CircleHelp, Sun, Moon, MonitorSmartphone, Columns3, ScrollText, SlidersHorizontal } from 'lucide-react'
import { usePrefs, useUI, HAS_WEBGL, type Theme } from '../store'

const THEME_NEXT: Record<Theme, Theme> = { system: 'light', light: 'dark', dark: 'system' }
const THEME_LABEL: Record<Theme, string> = { system: 'Match system', light: 'Light', dark: 'Dark' }

function ThemeButton() {
  const theme = usePrefs((s) => s.theme)
  const setTheme = usePrefs((s) => s.setTheme)
  const Icon = theme === 'light' ? Sun : theme === 'dark' ? Moon : MonitorSmartphone
  const next = THEME_NEXT[theme]
  return (
    <button
      className="icon-btn icon-btn-dark"
      onClick={() => setTheme(next)}
      aria-label={`Colour theme: ${THEME_LABEL[theme]}. Switch to ${THEME_LABEL[next]}`}
      title={`Theme: ${THEME_LABEL[theme]} (click for ${THEME_LABEL[next]})`}
    >
      <Icon size={18} aria-hidden />
      <span className="more-label" aria-hidden>
        Theme: {THEME_LABEL[theme]}
      </span>
    </button>
  )
}

/** Switches the era page between the single reading scroll and the three-column overview. */
function LayoutButton() {
  const layout = usePrefs((s) => s.layout)
  const setLayout = usePrefs((s) => s.setLayout)
  const toColumns = layout === 'scroll'
  const Icon = toColumns ? Columns3 : ScrollText
  const label = toColumns ? 'Show the era as three columns' : 'Show the era as one scroll'
  return (
    <button className="icon-btn icon-btn-dark" onClick={() => setLayout(toColumns ? 'columns' : 'scroll')} aria-label={label} title={label}>
      <Icon size={18} aria-hidden />
      <span className="more-label" aria-hidden>
        {toColumns ? 'Three columns' : 'One scroll'}
      </span>
    </button>
  )
}

export function TopBar() {
  const { dating, setDating, use3D, setUse3D } = usePrefs()
  const setSearchOpen = useUI((s) => s.setSearchOpen)
  const setTourStep = useUI((s) => s.setTourStep)
  const loc = useLocation()
  const onTimeline = loc.pathname.startsWith('/era/') || loc.pathname === '/'

  // On phones the settings fold into a menu; it closes on Escape, an outside click or a new page.
  // The menu remembers the page it was opened on, so it is closed on any other page.
  const [menuOn, setMenuOn] = useState<string | null>(null)
  const menu = menuOn === loc.pathname
  const setMenu = (open: boolean) => setMenuOn(open ? loc.pathname : null)
  const menuRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!menu) return
    const down = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOn(null)
    }
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setMenuOn(null)
      menuRef.current?.querySelector<HTMLElement>('.more-btn')?.focus()
    }
    document.addEventListener('pointerdown', down)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('pointerdown', down)
      document.removeEventListener('keydown', key)
    }
  }, [menu])
  return (
    <header className="topbar" aria-label="Site">
      <NavLink to="/era/patriarchs" className="brand" aria-label="Scripture in History, home">
        <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden>
          <path d="M4 7c4-1.6 8-1.6 12 .6v19c-4-2.2-8-2.2-12-.6z" fill="#e2c47c" />
          <path d="M28 7c-4-1.6-8-1.6-12 .6v19c4-2.2 8-2.2 12-.6z" fill="#c9a24e" />
          <path d="M16 3v4" stroke="#e2c47c" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <span className="brand-name">
          Scripture <em>in</em> History
        </span>
      </NavLink>
      <nav className="topnav" aria-label="Main">
        <NavLink to="/era/patriarchs" className={() => (onTimeline ? 'active' : '')}>
          Timeline
        </NavLink>
        <NavLink to="/library">Library</NavLink>
        <NavLink to="/sources">Sources<span className="nav-long">&nbsp;&amp; method</span></NavLink>
      </nav>
      <div className="topbar-tools">
        <button className="search-btn" onClick={() => setSearchOpen(true)} data-tour="search" aria-label="Search Scripture and history" aria-keyshortcuts="Control+K">
          <Search size={16} aria-hidden />
          <span className="search-btn-label">Search Scripture &amp; history</span>
          <kbd aria-hidden>Ctrl K</kbd>
        </button>
        <div className="topbar-more-wrap" ref={menuRef}>
        <button className="icon-btn icon-btn-dark more-btn" aria-expanded={menu} aria-controls="topbar-more" aria-label="Settings" title="Settings" onClick={() => setMenu(!menu)}>
          <SlidersHorizontal size={18} aria-hidden />
        </button>
        <div id="topbar-more" className={`topbar-more ${menu ? 'is-open' : ''}`}>
        <div className="seg seg-dark" role="radiogroup" aria-label="Dating view" title="How books and events are dated">
          <button role="radio" aria-checked={dating === 'scholarly'} className="seg-btn" onClick={() => setDating('scholarly')} title="Mainstream academic dating">
            Scholarly
          </button>
          <button role="radio" aria-checked={dating === 'traditional'} className="seg-btn" onClick={() => setDating('traditional')} title="Dates from church and synagogue tradition">
            Traditional
          </button>
        </div>
        {HAS_WEBGL && (
          <label className="switch" title="Turn the 3D visuals on or off">
            <input type="checkbox" checked={use3D} onChange={(e) => setUse3D(e.target.checked)} />
            <span className="switch-track" aria-hidden />
            3D
          </label>
        )}
        {onTimeline && <LayoutButton />}
        <ThemeButton />
        <button className="icon-btn icon-btn-dark" onClick={() => (setMenu(false), setTourStep(0))} aria-label="Show the guided tour" title="How to use this">
          <CircleHelp size={18} aria-hidden />
          <span className="more-label" aria-hidden>
            Guided tour
          </span>
        </button>
        </div>
        </div>
      </div>
    </header>
  )
}
