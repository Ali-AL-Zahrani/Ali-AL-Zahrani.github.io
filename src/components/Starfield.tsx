import { useEffect, useRef } from 'react'

// Static, decorative star field drawn once onto a fixed canvas.
// Stars vary in size, brightness and temperature (some warm, some cold).
// Seeded so the sky is the same on every visit.
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
}

const TINTS = ['236,231,220', '255,214,170', '200,215,255', '255,236,210', '220,228,255']

export default function Starfield() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = window.innerWidth
      const h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.scale(dpr, dpr)
      ctx.clearRect(0, 0, w, h)
      const rand = rng(2471)
      const count = Math.round((w * h) / 5200)
      for (let i = 0; i < count; i++) {
        const x = rand() * w
        const y = rand() * h
        const big = rand() > 0.965
        const r = big ? 0.9 + rand() * 0.7 : 0.25 + rand() * 0.55
        const a = big ? 0.55 + rand() * 0.35 : 0.12 + rand() * 0.45
        const tint = TINTS[Math.floor(rand() * TINTS.length)]
        ctx.beginPath()
        ctx.fillStyle = `rgba(${tint},${a})`
        ctx.arc(x, y, r, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    draw()
    let t: number | undefined
    const onResize = () => {
      window.clearTimeout(t)
      t = window.setTimeout(draw, 150)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full"
    />
  )
}
