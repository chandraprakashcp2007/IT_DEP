import { useEffect, useRef } from 'react'

/** Lightweight canvas particle burst (celebration). Self-removes when finished. */
export function Burst({ colors, count = 140, origin = { x: 0.5, y: 0.45 }, spread = 1 }: { colors: string[]; count?: number; origin?: { x: number; y: number }; spread?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current
    if (!c || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const g = c.getContext('2d')
    if (!g) return
    const low = document.documentElement.dataset.quality === 'low'
    const n = low ? Math.floor(count / 3) : count
    const dpr = Math.min(devicePixelRatio, 2)
    c.width = innerWidth * dpr
    c.height = innerHeight * dpr
    const ox = origin.x * c.width, oy = origin.y * c.height
    const ps = Array.from({ length: n }, (_, i) => {
      const a = Math.random() * Math.PI * 2
      const v = (4 + Math.random() * 10) * dpr * spread
      return { x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4 * dpr, life: 1, decay: 0.008 + Math.random() * 0.014, size: (1 + Math.random() * 3) * dpr, color: colors[i % colors.length], shard: Math.random() < 0.4, rot: Math.random() * 6 }
    })
    let raf = 0
    const tick = () => {
      g.clearRect(0, 0, c.width, c.height)
      g.globalCompositeOperation = 'lighter'
      let alive = 0
      for (const p of ps) {
        if (p.life <= 0) continue
        alive++
        p.vx *= 0.975; p.vy = p.vy * 0.975 + 0.18 * dpr
        p.x += p.vx; p.y += p.vy; p.life -= p.decay; p.rot += 0.1
        g.globalAlpha = Math.max(0, p.life)
        g.fillStyle = p.color
        if (p.shard) {
          g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillRect(-p.size, -p.size * 0.3, p.size * 2.4, p.size * 0.6); g.restore()
        } else {
          g.beginPath(); g.arc(p.x, p.y, p.size, 0, Math.PI * 2); g.fill()
        }
      }
      if (alive) raf = requestAnimationFrame(tick)
      else g.clearRect(0, 0, c.width, c.height)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [colors, count, origin.x, origin.y, spread])
  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-[70] h-full w-full" aria-hidden />
}
