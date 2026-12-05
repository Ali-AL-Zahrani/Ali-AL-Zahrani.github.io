import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, LazyMotion, domAnimation, m } from 'framer-motion'
import { person, projects } from '../content'
import type { Project } from '../content'
import Scene from './Scene'
import type { View } from './Scene'
import { looks } from './looks'
import { TRANSIT_PERIOD, nowSeconds, starFlux } from './shared'

const ext = { target: '_blank', rel: 'noopener noreferrer' } as const

type Props = {
  view: View
  go: (hash: string) => void
  reducedMotion: boolean
}

export default function FlightMode({ view, go, reducedMotion }: Props) {
  const [hovered, setHovered] = useState<string | null>(null)
  const focus = view.kind === 'planet' ? projects.find((p) => p.slug === view.slug) : undefined
  const idx = focus ? projects.indexOf(focus) : -1

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (view.kind === 'launch') return
      const target = e.target as HTMLElement
      if (target && /input|textarea/i.test(target.tagName)) return
      if (e.key === 'Escape' && view.kind === 'planet') go('#/system')
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const step = e.key === 'ArrowRight' ? 1 : -1
        const i = idx < 0 ? (step > 0 ? 0 : projects.length - 1) : (idx + step + projects.length) % projects.length
        go(`#/planet/${projects[i].slug}`)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [view, idx, go])

  return (
    <>
      <Scene
        view={view}
        hovered={hovered}
        onHover={setHovered}
        onSelect={(slug) => go(`#/planet/${slug}`)}
        reducedMotion={reducedMotion}
      />

      {view.kind !== 'launch' && (
        <SystemStrip active={focus?.slug ?? null} go={go} />
      )}

      {view.kind === 'system' && (
        <div className="pointer-events-none fixed top-16 left-0 z-20 w-full">
          <div className="mx-auto max-w-[1240px] px-8">
            <p className="serif text-3xl leading-none text-star">
              {person.name} <span className="ml-2 font-mono text-[11px] uppercase tracking-[0.08em] text-dim">{person.role}</span>
            </p>
            <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.08em] text-dim">
              <span className="text-signal">Sector 02 — Star system.</span> Select a planet to land on a project.
            </p>
          </div>
        </div>
      )}

      <LazyMotion features={domAnimation} strict>
      <AnimatePresence mode="wait">
        {focus && (
          <LandingReport
            key={focus.slug}
            project={focus}
            next={projects[(idx + 1) % projects.length]}
            go={go}
            reducedMotion={reducedMotion}
          />
        )}
      </AnimatePresence>
      </LazyMotion>
    </>
  )
}

/* ---------- bottom instrument strip: planet index + transit light curve ---------- */

function SystemStrip({ active, go }: { active: string | null; go: (h: string) => void }) {
  return (
    <nav
      aria-label="Planets"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-hair bg-void/80"
    >
      <div className="mx-auto flex h-14 max-w-[1240px] items-center gap-6 px-8 font-mono text-[11px] uppercase tracking-[0.08em] whitespace-nowrap">
        <span className="hidden text-dim 2xl:inline">Sector 02 — Star system</span>
        <ol className="flex items-center gap-5">
          {projects.map((p) => (
            <li key={p.slug}>
              <button
                type="button"
                onClick={() => go(`#/planet/${p.slug}`)}
                aria-current={active === p.slug ? 'true' : undefined}
                className={'flex items-center gap-2 uppercase tracking-[0.08em] ' + (active === p.slug ? 'text-signal' : 'text-dim hover:text-star')}
              >
                <span aria-hidden="true" className="inline-block h-2 w-2 rounded-full" style={{ background: looks[p.slug].colours[1] }} />
                <span className="hidden xl:inline">{p.name.length > 18 ? p.name.split(' ')[0] : p.name}</span>
                <span className="xl:hidden">{p.mission.replace('MISSION ', '')}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className="ml-auto flex items-center gap-4">
          {active && (
            <button type="button" onClick={() => go('#/system')} className="uppercase tracking-[0.08em] text-dim hover:text-star">
              ← Back to orbit
            </button>
          )}
          <LightCurve />
        </div>
      </div>
    </nav>
  )
}

function LightCurve() {
  const path = useRef<SVGPathElement>(null)
  const W = 150
  const H = 26
  useEffect(() => {
    let raf = 0
    const draw = () => {
      const now = nowSeconds()
      let d = ''
      const N = 90
      for (let i = 0; i <= N; i++) {
        const t = now - TRANSIT_PERIOD * 1.2 + (i / N) * TRANSIT_PERIOD * 1.2
        const f = starFlux(t)
        const x = (i / N) * W
        const y = 8 + (1 - f) * 900 // depth 1.2% → ~13px dip
        d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)
      }
      path.current?.setAttribute('d', d)
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [])
  return (
    <div className="hidden items-center gap-3 md:flex" title="Light curve of the star: a planet crossing it dims the light slightly. This is the transit method.">
      <span className="text-[10px] text-dim">Star flux</span>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" className="overflow-visible">
        <line x1="0" x2={W} y1={H - 0.5} y2={H - 0.5} stroke="rgba(236,231,220,0.12)" />
        <path ref={path} fill="none" stroke="#ff9f45" strokeWidth="1" />
      </svg>
    </div>
  )
}

/* ---------- landing report: side panel ---------- */

function LandingReport({
  project: p, next, go, reducedMotion,
}: { project: Project; next: Project; go: (h: string) => void; reducedMotion: boolean }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    ref.current?.focus({ preventScroll: true })
  }, [])
  return (
    <m.aside
      ref={ref}
      tabIndex={-1}
      aria-labelledby="report-title"
      initial={reducedMotion ? false : { opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 24 }}
      transition={{ duration: 0.45, ease: [0.65, 0, 0.35, 1], delay: reducedMotion ? 0 : 0.5 }}
      className="fixed top-12 right-0 bottom-14 z-40 w-full overflow-y-auto border-l border-hair bg-void/90 px-8 pt-6 pb-8 outline-none md:w-[540px]"
    >
      <p className="label flex items-center gap-3">
        <span className="text-signal">Landing report</span>
        <span>{p.mission}</span>
      </p>
      {p.badge && <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.08em] text-signal">{p.badge}</p>}
      <h2 id="report-title" className="serif mt-1.5 text-[2.3rem] leading-[1.02] text-star">
        {p.name}
        {p.nameAr && (
          <span lang="ar" dir="rtl" className="ar ml-3 align-middle text-2xl text-dim">
            {p.nameAr}
          </span>
        )}
      </h2>
      <p className="mt-2 font-mono text-[11px] leading-relaxed tracking-[0.04em] text-dim">{p.context}</p>
      <p className="mt-3 text-[15px] leading-snug text-star">{p.description}</p>

      <h3 className="label mt-5">{p.builtHeading ?? 'What I built'}</h3>
      <ul className="mt-2 space-y-1.5 text-[13.5px] leading-snug text-star/85">
        {p.built.map((b) => (
          <li key={b} className="relative pl-5 before:absolute before:left-0 before:top-[0.8em] before:h-px before:w-2.5 before:bg-dim">
            {b}
          </li>
        ))}
      </ul>

      <h3 className="label mt-5">Results</h3>
      {p.results.length > 0 ? (
        <dl className="mt-3 grid grid-cols-1 gap-2.5">
          {p.results.map((r) => (
            <div key={r.label} className="grid grid-cols-[7.5rem_1fr] items-baseline gap-4 border-t border-hair pt-2.5">
              {r.figure ? (
                <dt className="font-mono text-[1.35rem] leading-none whitespace-nowrap text-star">{r.figure}</dt>
              ) : (
                <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-dim">Result</dt>
              )}
              <dd className={'text-[13px] leading-snug ' + (r.figure ? 'text-dim' : 'text-star')}>{r.label}</dd>
            </div>
          ))}
        </dl>
      ) : (
        p.resultsLine && <p className="mt-4 border-t border-hair pt-3 font-mono text-[12px] uppercase tracking-[0.08em] text-star">{p.resultsLine}</p>
      )}
      {p.resultsNote && <p className="mt-4 text-[12.5px] text-dim">{p.resultsNote}</p>}

      <p className="mt-5 font-mono text-[11.5px] leading-relaxed tracking-[0.04em] text-dim">
        <span className="text-dim">STACK&nbsp;&nbsp;</span>
        {p.stack.join(' · ')}
      </p>

      {p.links.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3 font-mono text-[12px] uppercase tracking-[0.08em]">
          {p.links.map((l) => (
            <a key={l.href} className="hairlink" href={l.href} {...ext}>
              {l.label} ↗
            </a>
          ))}
        </div>
      )}

      <div className="mt-7 flex items-center justify-between border-t border-hair pt-4 font-mono text-[11px] uppercase tracking-[0.08em]">
        <button type="button" onClick={() => go('#/system')} className="uppercase tracking-[0.08em] text-dim hover:text-signal">
          ← Back to orbit
        </button>
        <button type="button" onClick={() => go(`#/planet/${next.slug}`)} className="uppercase tracking-[0.08em] text-dim hover:text-signal">
          Next planet →
        </button>
      </div>
    </m.aside>
  )
}
