import { useEffect, useRef, useState } from 'react'
import type { Quality } from '../lib/quality'
import type { NexusMood, NexusScene } from './NexusScene'

/**
 * Persistent cinematic environment behind entry, dashboard and farewell screens.
 * high: WebGL + bloom · balanced: WebGL, no post-processing · low: CSS + light canvas particles.
 */
export function Backdrop({ quality, mood, paused = false }: { quality: Quality; mood: NexusMood; paused?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sceneRef = useRef<NexusScene | null>(null)
  const [webglFailed, setWebglFailed] = useState(false)
  const [ready, setReady] = useState(false)
  const useGL = quality !== 'low' && !webglFailed

  useEffect(() => {
    if (!useGL || !canvasRef.current) return
    let cancelled = false
    import('./NexusScene')
      .then(({ NexusScene }) => {
        if (cancelled || !canvasRef.current) return
        try {
          sceneRef.current = new NexusScene(canvasRef.current, quality as 'high' | 'balanced', mood)
          requestAnimationFrame(() => setReady(true))
        } catch {
          setWebglFailed(true)
        }
      })
      .catch(() => setWebglFailed(true))
    return () => {
      cancelled = true
      sceneRef.current?.dispose()
      sceneRef.current = null
      setReady(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [useGL, quality])

  useEffect(() => { sceneRef.current?.setMood(mood) }, [mood])
  useEffect(() => { sceneRef.current?.setPaused(paused) }, [paused, ready])

  return (
    <div className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-700" style={{ opacity: paused ? 0 : 1 }} aria-hidden>
      <LiteBackdrop mood={mood} />
      {useGL && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full transition-opacity duration-[1600ms]"
          style={{ opacity: ready ? 1 : 0 }}
        />
      )}
      <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_0%,transparent_40%,rgba(3,4,9,0.55)_100%)]" />
    </div>
  )
}

const MOOD_TINT: Record<NexusMood, string> = {
  entry: 'rgba(69,227,255,0.22)', dashboard: 'rgba(58,140,255,0.2)', farewell: 'rgba(241,199,118,0.18)', world: 'rgba(69,227,255,0.18)',
}

function LiteBackdrop({ mood }: { mood: NexusMood }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current
    if (!c) return
    const g = c.getContext('2d')
    if (!g) return
    let raf = 0
    const dpr = Math.min(devicePixelRatio, 1.5)
    const resize = () => { c.width = innerWidth * dpr; c.height = innerHeight * dpr }
    resize()
    addEventListener('resize', resize)
    const pts = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), s: Math.random() * 1.6 + 0.4, v: Math.random() * 0.0006 + 0.0002 }))
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const draw = () => {
      g.clearRect(0, 0, c.width, c.height)
      for (const p of pts) {
        if (!reduce) p.y -= p.v
        if (p.y < 0) p.y = 1
        g.beginPath()
        g.fillStyle = `rgba(160,225,255,${0.25 + p.s * 0.2})`
        g.arc(p.x * c.width, p.y * c.height, p.s * dpr, 0, Math.PI * 2)
        g.fill()
      }
      if (!reduce && !document.hidden) raf = requestAnimationFrame(draw)
    }
    draw()
    const vis = () => { if (!document.hidden && !reduce) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw) } }
    document.addEventListener('visibilitychange', vis)
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', resize); document.removeEventListener('visibilitychange', vis) }
  }, [])
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#04060d]">
      <div className="absolute inset-0 transition-[background] duration-[1500ms]" style={{ background: `radial-gradient(60% 50% at 50% 30%, ${MOOD_TINT[mood]}, transparent 70%), radial-gradient(40% 40% at 85% 90%, rgba(140,114,255,0.12), transparent 70%)` }} />
      <div className="absolute inset-x-[-50%] bottom-0 h-[55%] floor-grid opacity-60" />
      <div className="absolute left-1/2 top-[18%] h-[38vmin] w-[38vmin] -translate-x-1/2 rounded-full border border-cyan/20 anim-spin-slow" style={{ boxShadow: '0 0 80px rgba(69,227,255,0.12) inset' }} />
      <div className="absolute left-1/2 top-[22%] h-[30vmin] w-[30vmin] -translate-x-1/2 rounded-full border border-violet/20 anim-spin-rev" />
      <canvas ref={ref} className="absolute inset-0 h-full w-full" />
    </div>
  )
}
