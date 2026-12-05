import * as THREE from 'three'

/** World-space anchors of each planet, filled by <Planet>, read by the camera rig. */
export const planetAnchors = new Map<string, THREE.Object3D>()

export const SUN_RADIUS = 2.1

/** Transit of a tiny planet across the star every 10 s (CLAUDE.md, Galaxy Hunters). */
export const TRANSIT_PERIOD = 10
export const TRANSIT_LENGTH = 2.2

/** 0..1 progress through the transit, or -1 when the planet is not in front of the star. */
export function transitProgress(seconds: number): number {
  const t = seconds % TRANSIT_PERIOD
  return t < TRANSIT_LENGTH ? t / TRANSIT_LENGTH : -1
}

/** Relative brightness of the star seen from the camera (1 = no transit). */
export function starFlux(seconds: number): number {
  const p = transitProgress(seconds)
  if (p < 0) return 1
  // trapezoid with smooth ingress / egress
  const edge = 0.18
  const depth = 0.012
  const s = p < edge ? p / edge : p > 1 - edge ? (1 - p) / edge : 1
  const smooth = s * s * (3 - 2 * s)
  return 1 - depth * smooth
}

export const clockStart = performance.now()
export const nowSeconds = () => (performance.now() - clockStart) / 1000

export function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

let glowTexture: THREE.Texture | null = null
/** Soft radial gradient used for the star glow and the heartbeat glow. */
export function getGlowTexture() {
  if (glowTexture) return glowTexture
  const size = 128
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(0.2, 'rgba(255,255,255,0.45)')
  grad.addColorStop(0.5, 'rgba(255,255,255,0.1)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, size, size)
  glowTexture = new THREE.CanvasTexture(c)
  glowTexture.colorSpace = THREE.SRGBColorSpace
  return glowTexture
}
