// Visual settings for each project planet (CLAUDE.md §4.3 "Look").
// Order on the orbits, inner to outer, follows the order in content.ts.

export type Surface = 'desert' | 'ocean' | 'coral' | 'pale' | 'night' | 'gas'

export type Look = {
  surface: Surface
  radius: number
  orbit: number
  /** starting angle on the orbit, radians */
  phase: number
  /** orbit speed, radians per second (very slow) */
  speed: number
  tilt: number
  colours: [string, string, string]
  atmosphere: string
}

export const looks: Record<string, Look> = {
  mirsad: {
    surface: 'desert', radius: 0.55, orbit: 6.2, phase: 0.6, speed: 0.022, tilt: 0.25,
    colours: ['#8a6a43', '#c9a476', '#e0caa0'], atmosphere: '#d9b98a',
  },
  'terra-sentinel-x': {
    surface: 'ocean', radius: 0.72, orbit: 8.8, phase: 2.4, speed: 0.017, tilt: 0.4,
    colours: ['#0f2f3a', '#2c6670', '#c8d6d4'], atmosphere: '#7fb3bd',
  },
  pcps: {
    surface: 'coral', radius: 0.62, orbit: 11.4, phase: 4.3, speed: 0.013, tilt: 0.15,
    colours: ['#9a5a4c', '#cf8f7c', '#e9c2ae'], atmosphere: '#e7a995',
  },
  'wheelchair-monitor': {
    surface: 'pale', radius: 0.45, orbit: 14.0, phase: 0.2 + Math.PI, speed: 0.011, tilt: 0.1,
    colours: ['#b9ad9b', '#e6dccb', '#f4ede1'], atmosphere: '#f3e4cc',
  },
  yaqth: {
    surface: 'night', radius: 0.62, orbit: 16.8, phase: 5.6, speed: 0.009, tilt: 0.35,
    colours: ['#141631', '#2a2d5a', '#4a4f86'], atmosphere: '#6b72b8',
  },
  'galaxy-hunters': {
    surface: 'gas', radius: 1.25, orbit: 20.5, phase: 3.75, speed: 0.006, tilt: 0.12,
    colours: ['#8f6c43', '#cfae7f', '#ece0c8'], atmosphere: '#e0c79e',
  },
}

export const surfaceIndex: Record<Surface, number> = {
  desert: 0, ocean: 1, coral: 2, pale: 3, night: 4, gas: 5,
}
