import { person } from '../content'

export type Mode = 'flight' | 'log'

type Props = { mode: Mode; flightReady: boolean; onMode: (m: Mode) => void }

export default function Hud({ mode, flightReady, onMode }: Props) {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-hair bg-void/85 backdrop-blur-[2px]">
      <div className="mx-auto flex h-12 max-w-[1240px] items-center gap-3 px-4 font-mono text-[10px] uppercase tracking-[0.05em] whitespace-nowrap sm:gap-6 sm:px-8 sm:text-[11px] sm:tracking-[0.08em]">
        <a href="#top" className="text-star hover:text-signal">
          {person.hudName}
        </a>
        <span className="hidden text-dim md:inline">
          {person.coordinates} — {person.city.toUpperCase()}
        </span>

        <div className="ml-auto flex items-center gap-3 sm:gap-6">
          <div role="group" aria-label="View mode" className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => flightReady && onMode('flight')}
              aria-pressed={mode === 'flight'}
              aria-disabled={!flightReady}
              title={flightReady ? 'Flight mode' : 'Flight mode is being built'}
              className={
                'uppercase ' +
                (mode === 'flight' ? 'text-signal' : flightReady ? 'text-dim hover:text-star' : 'cursor-not-allowed text-dim/50')
              }
            >
              Flight
            </button>
            <span className="text-dim/50">/</span>
            <button
              type="button"
              onClick={() => onMode('log')}
              aria-pressed={mode === 'log'}
              className={'uppercase ' + (mode === 'log' ? 'text-signal' : 'text-dim hover:text-star')}
            >
              Log
            </button>
          </div>

          <span className="hidden h-4 w-px bg-hair sm:block" aria-hidden="true" />

          <a className="hover:text-signal" href={person.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn ↗
          </a>
          <a className="hover:text-signal" href={person.github} target="_blank" rel="noopener noreferrer">
            GitHub ↗
          </a>
          <a className="hidden hover:text-signal sm:inline" href={person.resume} target="_blank" rel="noopener">
            Résumé
          </a>
        </div>
      </div>
    </header>
  )
}
