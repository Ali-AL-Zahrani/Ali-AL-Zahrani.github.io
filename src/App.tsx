import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react'
import Hud from './components/Hud'
import type { Mode } from './components/Hud'
import LogPage, { Hero } from './components/LogPage'
import Starfield from './components/Starfield'
import { projects } from './content'
import type { View } from './flight/Scene'

// The 3D voyage is loaded only after the first HTML paint.
const FlightMode = lazy(() => import('./flight/FlightMode'))

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
  } catch {
    return false
  }
}

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const webgl = hasWebGL()
const isSmall = () => window.innerWidth < 768 || window.matchMedia('(pointer: coarse)').matches

// Flight is the default on desktop; Log on mobile, without WebGL, or with reduced motion.
const initialMode: Mode = webgl && !reducedMotion && !isSmall() ? 'flight' : 'log'

function useHash() {
  const [hash, setHash] = useState(window.location.hash)
  useEffect(() => {
    const on = () => setHash(window.location.hash)
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return hash
}

function viewFromHash(hash: string): View {
  const m = hash.match(/^#\/planet\/([\w-]+)$/)
  if (m && projects.some((p) => p.slug === m[1])) return { kind: 'planet', slug: m[1] }
  if (hash === '#/system') return { kind: 'system' }
  return { kind: 'launch' }
}

// Log mode deep links: #/planet/<slug>, #/galaxy/<slug>, #/station, #/system ...
function targetFromHash(hash: string): HTMLElement | null {
  const m = hash.match(/^#\/(planet|galaxy)\/([\w-]+)$/)
  if (m) return document.getElementById(`${m[1]}-${m[2]}`)
  const s = hash.match(/^#\/([\w-]+)$/)
  if (s) return document.getElementById(s[1])
  return null
}

function useLogDeepLinks(active: boolean, hash: string) {
  useEffect(() => {
    if (!active) return
    const el = targetFromHash(hash)
    if (!el) return
    document.querySelectorAll('.target-flash').forEach((n) => n.classList.remove('target-flash'))
    el.classList.add('target-flash')
    el.scrollIntoView({ block: 'start' })
  }, [active, hash])
}

export default function App() {
  const [mode, setMode] = useState<Mode>(initialMode)
  const hash = useHash()
  const view = useMemo(() => viewFromHash(hash), [hash])
  useLogDeepLinks(mode === 'log', hash)

  const go = useCallback((h: string) => {
    window.location.hash = h
  }, [])

  useEffect(() => {
    document.documentElement.style.overflow = mode === 'flight' ? 'hidden' : ''
    window.scrollTo(0, 0)
  }, [mode])

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-14 focus:z-[60] focus:bg-void focus:px-3 focus:py-2">
        Skip to content
      </a>
      <Hud mode={mode} flightReady={webgl} onMode={setMode} />

      {mode === 'log' ? (
        <>
          <Starfield />
          <div id="main">
            <LogPage />
          </div>
        </>
      ) : (
        <>
          <Suspense fallback={<Starfield />}>
            <FlightMode view={view} go={go} reducedMotion={reducedMotion} />
          </Suspense>

          <div
            id="main"
            className={
              'pointer-events-none fixed inset-0 z-20 flex items-center transition-opacity duration-700 ' +
              (view.kind === 'launch' ? 'opacity-100' : 'opacity-0')
            }
            aria-hidden={view.kind !== 'launch'}
          >
            <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,8,11,0.9)_0%,rgba(7,8,11,0.6)_55%,rgba(7,8,11,0)_75%)] min-[900px]:right-auto min-[900px]:w-[62%] min-[900px]:bg-[linear-gradient(90deg,rgba(7,8,11,0.88)_0%,rgba(7,8,11,0.55)_55%,rgba(7,8,11,0)_100%)]" />
            <div className="relative mx-auto w-full max-w-[1240px] self-start px-5 pt-20 sm:px-8 min-[900px]:self-center min-[900px]:pt-0">
              <div className={view.kind === 'launch' ? 'pointer-events-auto inline-block' : 'inline-block'}>
                <Hero overlay onBegin={() => go('#/system')} />
              </div>
            </div>
          </div>

          {/* Every word stays in the page as real HTML for search engines, screen readers and copy/paste. */}
          <div className="sr-only">
            <LogPage withHero={false} />
          </div>
        </>
      )}
    </>
  )
}
