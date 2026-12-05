import type { ReactNode } from 'react'
import { community, person, projects, skills, station, transmission } from '../content'
import type { Project } from '../content'

const ext = { target: '_blank', rel: 'noopener noreferrer' } as const

function Sector({ id, sector, title, children }: { id: string; sector: string; title: ReactNode; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-t border-hair pt-10 pb-20 sm:pt-12">
      <div className="grid gap-8 md:grid-cols-[200px_1fr] md:gap-10">
        <div>
          <p className="label">{sector}</p>
          <h2 id={`${id}-title`} className="serif mt-2 text-4xl leading-none text-star sm:text-[2.5rem]">
            {title}
          </h2>
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  )
}

function PlanetMark({ colour }: { colour: string }) {
  // A tiny shaded disc: lit limb top-left, soft terminator toward bottom-right.
  return (
    <span
      aria-hidden="true"
      className="inline-block h-3.5 w-3.5 shrink-0 rounded-full"
      style={{
        background: `radial-gradient(circle at 32% 30%, ${colour} 0%, ${colour} 38%, rgba(7,8,11,0.85) 100%)`,
        boxShadow: 'inset -1px -1px 2px rgba(0,0,0,0.6)',
      }}
    />
  )
}

export function Hero({ onBegin, overlay = false }: { onBegin?: () => void; overlay?: boolean }) {
  return (
    <section
      id={overlay ? 'launch' : 'top'}
      className={
        overlay
          ? 'relative flex max-w-[62rem] flex-col'
          : 'relative flex min-h-[calc(100svh-3rem)] flex-col justify-center pb-16 pt-24 sm:pt-28'
      }
    >
      <p className="label">
        <span className="text-signal">+</span>&nbsp; Ship’s log · Origin {person.coordinates}
      </p>
      <h1 className="serif mt-5 text-[clamp(3.6rem,13vw,10.5rem)] leading-[0.88] tracking-[-0.01em] text-star">
        Ali <em className="italic">AlZahrani</em>
      </h1>
      <p className="mt-7 font-mono text-[12px] uppercase tracking-[0.08em] text-star sm:text-[13px]">{person.role}</p>
      <p className="mt-6 max-w-[38rem] text-[1.0625rem] leading-relaxed text-star/90">{person.intro}</p>
      <p className="mt-7 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.08em] text-star">
        <span className="signal-dot" aria-hidden="true" />
        {person.status}
      </p>
      <nav aria-label="Contact" className="mt-10 flex flex-wrap gap-x-8 gap-y-3 font-mono text-[12px] uppercase tracking-[0.08em]">
        <a className="hairlink" href={person.linkedin} {...ext}>LinkedIn ↗</a>
        <a className="hairlink" href={person.github} {...ext}>GitHub ↗</a>
        <a className="hairlink" href={person.resume} target="_blank" rel="noopener">Résumé</a>
        <a className="hairlink" href={`mailto:${person.email}`}>Email</a>
      </nav>
      {onBegin ? (
        <button type="button" onClick={onBegin} className="label mt-14 inline-block self-start text-star hover:text-signal">
          Begin voyage ↓
        </button>
      ) : (
        <a href="#station" className="label mt-16 inline-block self-start hover:text-signal sm:mt-20">
          Begin voyage ↓
        </a>
      )}
    </section>
  )
}

function Station() {
  return (
    <Sector id="station" sector="Sector 01 — Station" title={<>The <em>Station</em></>}>
      <div className="space-y-14">
        {station.map((g, gi) => (
          <div key={g.label}>
            <h3 className="label flex items-center gap-3">
              <span className="text-signal">{String(gi + 1).padStart(2, '0')}</span>
              {g.label}
            </h3>
            <ol className="mt-6 space-y-10 border-l border-hair pl-5 sm:pl-8">
              {g.entries.map((e) => (
                <li key={e.title + e.org}>
                  <h4 className="text-lg font-medium text-star">
                    {e.title} <span className="text-dim">— {e.org}</span>
                  </h4>
                  {e.kind && <p className="label mt-1">{e.kind}</p>}
                  {e.points.length > 0 && (
                    <ul className="mt-4 space-y-3 text-star/85">
                      {e.points.map((p) => (
                        <li key={p} className="relative pl-5 before:absolute before:left-0 before:top-[0.8em] before:h-px before:w-2.5 before:bg-dim">
                          {p}
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </Sector>
  )
}

function ProjectEntry({ p, next }: { p: Project; next?: Project }) {
  return (
    <article id={`planet-${p.slug}`} aria-labelledby={`planet-${p.slug}-title`} className="scroll-mt-20 border-b border-hair py-12 first:pt-2 last:border-b-0">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <PlanetMark colour={p.colour} />
        <span className="label">{p.mission}</span>
        {p.badge && <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-signal">{p.badge}</span>}
      </div>

      <h3 id={`planet-${p.slug}-title`} className="serif mt-4 text-[2.5rem] leading-[1.05] text-star sm:text-5xl">
        {p.name}
        {p.nameAr && (
          <span lang="ar" dir="rtl" className="ar ml-4 align-middle text-2xl text-dim sm:text-3xl">
            {p.nameAr}
          </span>
        )}
      </h3>
      <p className="mt-3 font-mono text-[11.5px] leading-relaxed tracking-[0.04em] text-dim">{p.context}</p>
      <p className="mt-5 max-w-[42rem] text-[1.0625rem] text-star">{p.description}</p>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_15rem]">
        <div>
          <h4 className="label">{p.builtHeading ?? 'What I built'}</h4>
          <ul className="mt-4 space-y-3 text-star/85">
            {p.built.map((b) => (
              <li key={b} className="relative pl-5 before:absolute before:left-0 before:top-[0.8em] before:h-px before:w-2.5 before:bg-dim">
                {b}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="label">Results</h4>
          {p.results.length > 0 ? (
            <dl className="mt-4 space-y-5">
              {p.results.map((r) =>
                r.figure ? (
                  <div key={r.label} className="border-l border-hair pl-4">
                    <dt className="font-mono text-[1.75rem] leading-none tracking-[-0.01em] text-star">{r.figure}</dt>
                    <dd className="mt-2 text-[13px] leading-snug text-dim">{r.label}</dd>
                  </div>
                ) : (
                  <div key={r.label} className="border-l border-hair pl-4">
                    <dt className="sr-only">Result</dt>
                    <dd className="text-[13.5px] leading-snug text-star">{r.label}</dd>
                  </div>
                ),
              )}
            </dl>
          ) : (
            p.resultsLine && <p className="mt-4 border-l border-hair pl-4 font-mono text-[12px] uppercase tracking-[0.08em] text-star">{p.resultsLine}</p>
          )}
          {p.resultsNote && <p className="mt-5 text-[12.5px] leading-snug text-dim">{p.resultsNote}</p>}
        </div>
      </div>

      <p className="mt-8 font-mono text-[11.5px] tracking-[0.04em] text-dim">
        <span className="text-dim">STACK&nbsp;&nbsp;</span>
        {p.stack.join(' · ')}
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3 font-mono text-[12px] uppercase tracking-[0.08em]">
        {p.links.map((l) => (
          <a key={l.href} className="hairlink" href={l.href} {...ext}>
            {l.label} ↗
          </a>
        ))}
        {next && (
          <a href={`#/planet/${next.slug}`} className="ml-auto text-dim hover:text-signal">
            Next planet →
          </a>
        )}
      </div>
    </article>
  )
}

function Projects() {
  return (
    <Sector id="system" sector="Sector 02 — Star system" title={<>Six <em>planets</em></>}>
      <p className="label mb-6">Projects, inner orbit to outer</p>
      <ol aria-label="Project index" className="mb-10 grid gap-x-6 gap-y-2 font-mono text-[12px] uppercase tracking-[0.06em] sm:grid-cols-2">
        {projects.map((p) => (
          <li key={p.slug}>
            <a href={`#/planet/${p.slug}`} className="group flex items-center gap-3 text-dim hover:text-star">
              <PlanetMark colour={p.colour} />
              <span className="text-dim group-hover:text-signal">{p.mission.replace('MISSION ', '')}</span>
              <span>{p.name}</span>
            </a>
          </li>
        ))}
      </ol>
      <div className="ruler mb-4" aria-hidden="true" />
      {projects.map((p, i) => (
        <ProjectEntry key={p.slug} p={p} next={projects[i + 1]} />
      ))}
    </Sector>
  )
}

function Community() {
  return (
    <Sector id="galaxy" sector="Sector 03 — Galaxy" title={<>The <em>community</em></>}>
      <p className="label">{community.label}</p>
      <div className="ticks mt-6 max-w-[40rem] border border-hair px-5 py-4">
        <p className="font-mono text-[13px] uppercase tracking-[0.06em] text-star">{community.core}</p>
        <p className="mt-1 text-[13.5px] text-dim">{community.certifiedBy}</p>
      </div>

      <h3 className="label mt-12">Student clubs</h3>
      <ul className="mt-5 space-y-7">
        {community.clubs.map((c) => (
          <li key={c.slug} id={`galaxy-${c.slug}`} className="scroll-mt-20">
            <p className="text-lg font-medium text-star">{c.name}</p>
            <p className="label mt-1">{c.role}</p>
            <p className="mt-2 max-w-[42rem] text-star/85">{c.summary}</p>
          </li>
        ))}
      </ul>

      <h3 className="label mt-14">Certified activities · {community.activitiesOrg}</h3>
      <table className="mt-5 w-full border-collapse text-left">
        <thead className="sr-only">
          <tr>
            <th scope="col">Number</th>
            <th scope="col">Activity</th>
            <th scope="col">Hours</th>
          </tr>
        </thead>
        <tbody>
          {community.activities.map((a, i) => (
            <tr key={a.slug} id={`galaxy-${a.slug}`} className="scroll-mt-20 border-t border-hair align-top">
              <td className="w-12 py-4 pr-3 font-mono text-[11px] tracking-[0.08em] text-dim">{String(i + 1).padStart(2, '0')}</td>
              <td className="py-4 pr-4">
                <p className="text-star">{a.title}</p>
                <p lang="ar" dir="rtl" className="ar mt-1 text-right text-[14px] text-dim sm:text-left" style={{ unicodeBidi: 'plaintext' }}>
                  {a.titleAr}
                </p>
              </td>
              <td className="w-20 py-4 text-right font-mono text-[13px] whitespace-nowrap text-star">
                {a.hours} <span className="text-[10px] text-dim">HRS</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Sector>
  )
}

function Instruments() {
  return (
    <Sector id="instruments" sector="Sector 04 — Instruments" title={<>Instrument <em>panel</em></>}>
      <dl className="divide-y divide-hair border-y border-hair">
        {skills.map((s) => (
          <div key={s.group} className="grid gap-1 py-4 sm:grid-cols-[13rem_1fr] sm:gap-6">
            <dt className="label pt-[2px]">{s.group}</dt>
            <dd className="font-mono text-[12.5px] leading-relaxed tracking-[0.02em] text-star">{s.items.join(' · ')}</dd>
          </div>
        ))}
      </dl>
    </Sector>
  )
}

function Transmission() {
  return (
    <Sector id="transmission" sector="Sector 05 — Transmission" title={<>Contact</>}>
      <p className="serif max-w-[36rem] text-3xl leading-tight text-star sm:text-4xl">
        <em>{transmission.line}</em>
      </p>
      <dl className="mt-10 grid max-w-[40rem] gap-y-4 font-mono text-[12.5px] tracking-[0.04em]">
        {[
          ['Email', person.email, `mailto:${person.email}`],
          ['LinkedIn', 'in/ali-ahmed-alzahrani ↗', person.linkedin],
          ['GitHub', 'Ali-AL-Zahrani ↗', person.github],
          ['Résumé', 'resume.pdf ↗', person.resume],
        ].map(([k, v, href]) => (
          <div key={k} className="grid grid-cols-[6.5rem_1fr] items-baseline gap-4 border-b border-hair pb-4">
            <dt className="label">{k}</dt>
            <dd className="min-w-0 break-words">
              <a className="hairlink" href={href} {...(href.startsWith('mailto:') ? {} : ext)}>
                {v}
              </a>
            </dd>
          </div>
        ))}
      </dl>
    </Sector>
  )
}

export default function LogPage({ withHero = true }: { withHero?: boolean }) {
  return (
    <>
      <main className="mx-auto max-w-[1240px] px-5 sm:px-8">
        {withHero && <Hero />}
        <Station />
        <Projects />
        <Community />
        <Instruments />
        <Transmission />
      </main>
      <footer className="mx-auto flex max-w-[1240px] items-center justify-between border-t border-hair px-5 py-6 sm:px-8">
        <p className="label">© {person.name} · {person.city}</p>
        <a href="#top" className="label hover:text-signal">Log mode</a>
      </footer>
    </>
  )
}
