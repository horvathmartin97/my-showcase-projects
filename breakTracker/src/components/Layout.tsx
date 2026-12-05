import { useEffect, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router'

const navClass = ({ isActive }: { isActive: boolean }) =>
  `whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-teal-600 ${
    isActive
      ? 'bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-200'
      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
  }`

/** Scroll to the #anchor on load and navigation, otherwise back to the top. */
function useScrollOnNavigate() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (el) {
        el.scrollIntoView()
        return
      }
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])
}

export function Layout({ children }: { children: ReactNode }) {
  useScrollOnNavigate()
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 dark:focus:bg-slate-900"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 pt-[env(safe-area-inset-top)] backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2 sm:px-6">
          <Link to="/" className="flex items-center gap-2 rounded-lg py-1 font-bold focus-visible:outline-2 focus-visible:outline-teal-600">
            <svg viewBox="0 0 32 32" className="size-7 shrink-0" aria-hidden>
              <circle cx="16" cy="16" r="14" className="fill-teal-700 dark:fill-teal-500" />
              <path d="M16 8v8l5 3" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
            </svg>
            <span className="whitespace-nowrap text-base sm:text-lg">Break Tracker</span>
          </Link>
          <nav aria-label="Main" className="flex gap-1">
            <NavLink to="/" end className={navClass}>
              Tracker
            </NavLink>
            <NavLink to="/docs" className={navClass}>
              <span className="min-[420px]:hidden">Docs</span>
              <span className="hidden min-[420px]:inline">How it works</span>
            </NavLink>
          </nav>
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 sm:px-6 sm:py-8">
        {children}
      </main>
      <footer className="border-t border-slate-200 px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        A personal tracker. Not connected to Astra and not an official record. Data stays in this browser.
      </footer>
    </div>
  )
}
