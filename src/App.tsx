import { useEffect, useState } from 'react'
import Hud from './components/Hud'
import type { Mode } from './components/Hud'
import LogPage from './components/LogPage'
import Starfield from './components/Starfield'

// Flight mode (the 3D voyage) arrives in phase 2. Until then Log mode is the only mode.
const FLIGHT_READY = false

// Deep links: #/planet/<slug>, #/galaxy/<slug>, #/station, #/system, ...
function targetFromHash(hash: string): HTMLElement | null {
  const m = hash.match(/^#\/(planet|galaxy)\/([\w-]+)$/)
  if (m) return document.getElementById(`${m[1]}-${m[2]}`)
  const s = hash.match(/^#\/([\w-]+)$/)
  if (s) return document.getElementById(s[1])
  return null
}

function useDeepLinks() {
  useEffect(() => {
    let last: HTMLElement | null = null
    const go = () => {
      const el = targetFromHash(window.location.hash)
      if (!el) return
      last?.classList.remove('target-flash')
      el.classList.add('target-flash')
      last = el
      el.scrollIntoView({ block: 'start' })
    }
    go()
    window.addEventListener('hashchange', go)
    return () => window.removeEventListener('hashchange', go)
  }, [])
}

export default function App() {
  const [mode, setMode] = useState<Mode>('log')
  useDeepLinks()

  return (
    <>
      <a href="#station" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-14 focus:z-[60] focus:bg-void focus:px-3 focus:py-2">
        Skip to content
      </a>
      <Starfield />
      <Hud mode={mode} flightReady={FLIGHT_READY} onMode={setMode} />
      <LogPage />
    </>
  )
}
