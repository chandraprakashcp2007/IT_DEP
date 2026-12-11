import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChevronRight, SkipForward, Volume2, VolumeX } from 'lucide-react'
import { useConfig } from '../config/ConfigContext'
import { useStore } from '../state/store'
import { sound } from '../lib/audio'
import type { IntroScene } from '../scenes/IntroScene'
import { INTRO_TIMELINE } from '../scenes/timeline'
import { EASE } from '../ui/motion'

type Mode = 'video' | '3d' | 'lite'

export default function Intro({ onDone }: { onDone: () => void }) {
  const cfg = useConfig()
  const { settings, updateSettings } = useStore()
  const video = cfg.media.introVideo
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 700
  const initial: Mode = video && (video.mp4 || video.webm || video.mobileMp4) && settings.quality !== 'low' ? 'video' : settings.quality === 'low' ? 'lite' : '3d'
  const [mode, setMode] = useState<Mode>(initial)
  const [revealAt, setRevealAt] = useState<number | null>(null) // seconds since start when the flash fires
  const [t, setT] = useState(0)
  const [soundOn, setSoundOn] = useState(false)
  const startRef = useRef(performance.now())
  // QA only: ?introAt=5.2 freezes the cinematic and overlays at that moment.
  const fixedAt = useMemo(() => { const v = new URLSearchParams(location.search).get('introAt'); return v !== null && Number.isFinite(Number(v)) ? Number(v) : null }, [])
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const doneRef = useRef(false)

  const finish = useCallback(() => {
    if (doneRef.current) return
    doneRef.current = true
    onDone()
  }, [onDone])

  // master clock for overlays
  useEffect(() => {
    let raf = 0
    const tick = () => { setT(fixedAt ?? (performance.now() - startRef.current) / 1000); raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  // 3D cinematic
  useEffect(() => {
    if (mode !== '3d' || !canvasRef.current) return
    let scene: IntroScene | null = null
    let cancelled = false
    import('../scenes/IntroScene')
      .then(({ IntroScene }) => {
        if (cancelled || !canvasRef.current) return
        scene = new IntroScene(canvasRef.current, settings.quality === 'high' ? 'high' : 'balanced')
        scene.fixedTime = fixedAt
        startRef.current = performance.now()
        scene.play()
        setRevealAt(INTRO_TIMELINE.flash)
      })
      .catch(() => setMode('lite'))
    return () => { cancelled = true; scene?.dispose() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode])

  useEffect(() => {
    if (mode === 'lite') { startRef.current = performance.now(); setRevealAt(2.4) }
  }, [mode])

  // sound cues
  const cued = useRef<Set<string>>(new Set())
  useEffect(() => {
    if (!soundOn || revealAt === null) return
    const cue = (id: string, at: number, fn: () => void) => { if (t >= at && !cued.current.has(id)) { cued.current.add(id); fn() } }
    cue('whoosh', revealAt - 0.6, () => sound.play('whoosh'))
    cue('granted', revealAt + 0.4, () => sound.play('granted'))
  }, [t, soundOn, revealAt])

  // auto-continue after the reveal has breathed
  useEffect(() => {
    if (revealAt !== null && fixedAt === null && t > revealAt + 7.5) finish()
  }, [t, revealAt, finish, fixedAt])

  const r = revealAt === null ? -1 : t - revealAt // time since reveal
  const showFlash = r > -0.1 && r < 1.2
  const revealed = r >= 0.2
  const letterbox = revealAt === null || r < 0.2

  const enableSound = () => {
    sound.unlock()
    if (settings.muted) updateSettings({ muted: false })
    sound.setMuted(false)
    setSoundOn(true)
    sound.play('click')
  }
  const toggleSound = () => {
    if (soundOn) { sound.setMuted(true); updateSettings({ muted: true }); setSoundOn(false) }
    else enableSound()
  }

  return (
    <div className="fixed inset-0 z-40 overflow-hidden bg-black" role="region" aria-label="Opening cinematic">
      {mode === 'video' && video && (
        <video
          className="absolute inset-0 h-full w-full object-cover"
          autoPlay muted={!soundOn} playsInline preload="auto" poster={video.poster}
          onPlaying={() => { startRef.current = performance.now() }}
          onLoadedMetadata={(e) => { const d = e.currentTarget.duration; startRef.current = performance.now(); setRevealAt(Number.isFinite(d) && d > 1 ? d - 0.3 : 6) }}
          onError={() => setMode('3d')}
        >
          {isMobile && video.mobileMp4 && <source src={video.mobileMp4} type="video/mp4" />}
          {video.webm && <source src={video.webm} type="video/webm" />}
          {video.mp4 && <source src={video.mp4} type="video/mp4" />}
        </video>
      )}
      {mode === '3d' && <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />}
      {mode === 'lite' && <LiteIntro t={t} />}

      {/* Scene 1 caption */}
      <AnimatePresence>
        {t > 0.4 && (revealAt === null || t < revealAt - 1.4) && (
          <motion.div className="absolute inset-x-0 bottom-[16%] text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.6 } }}>
            <div className="hud-label !text-[10px] !tracking-[0.5em] text-ice/60">
              {t < (revealAt ?? 99) - 3 ? 'Establishing link' : 'Opening the portal'}
              <span className="anim-blink">_</span>
            </div>
            <div className="mx-auto mt-3 h-px w-40 overflow-hidden bg-white/10">
              <motion.div className="h-full bg-cyan" style={{ width: `${Math.min(100, (t / Math.max(1, revealAt ?? 6.5)) * 100)}%` }} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cinematic letterbox */}
      <motion.div className="absolute inset-x-0 top-0 z-10 bg-black" initial={{ height: '11vh' }} animate={{ height: letterbox ? '11vh' : '0vh' }} transition={{ duration: 1.4, ease: EASE }} />
      <motion.div className="absolute inset-x-0 bottom-0 z-10 bg-black" initial={{ height: '11vh' }} animate={{ height: letterbox ? '11vh' : '0vh' }} transition={{ duration: 1.4, ease: EASE }} />

      {/* Energy flash */}
      <AnimatePresence>
        {showFlash && (
          <motion.div
            className="absolute inset-0 z-20"
            style={{ background: 'radial-gradient(circle at 50% 50%, #ffffff 0%, #bff3ff 25%, rgba(69,227,255,0.6) 50%, rgba(10,20,50,0) 80%)' }}
            initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: [0, 1, 0], scale: [0.6, 1.4, 1.8] }} transition={{ duration: 1.3, times: [0, 0.18, 1], ease: 'easeOut' }}
          />
        )}
      </AnimatePresence>

      {/* Scene 3: KIOT reveal */}
      {revealed && (
        <div className="absolute inset-0 z-30 grid place-items-center px-6">
          <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_50%,rgba(2,4,10,0.15),rgba(2,4,10,0.75))]" />
          <div className="relative max-w-5xl text-center">
            {cfg.logoUrl && (
              <motion.img src={cfg.logoUrl} alt={`${cfg.collegeName} logo`} className="mx-auto mb-6 h-16 w-auto sm:h-20" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EASE }} />
            )}
            <SplitReveal text={cfg.collegeName.toUpperCase()} className="font-display text-[clamp(22px,4.6vw,64px)] font-semibold leading-[1.05] tracking-[0.04em] text-chrome" delay={0.1} />
            <motion.div className="mt-3 font-display text-[clamp(13px,1.6vw,20px)] font-medium tracking-[0.6em] text-gold" initial={{ opacity: 0, letterSpacing: '1.2em' }} animate={{ opacity: 1, letterSpacing: '0.6em' }} transition={{ duration: 1.4, delay: 0.7, ease: EASE }}>
              {cfg.location.toUpperCase()}
            </motion.div>
            <motion.div className="mx-auto my-7 h-px w-[min(520px,80vw)] bg-[linear-gradient(90deg,transparent,rgba(180,236,255,0.8),transparent)]" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.2, delay: 1.1, ease: EASE }} />
            <motion.div className="font-display text-[clamp(16px,2.4vw,30px)] font-light tracking-[0.18em] text-white" initial={{ opacity: 0, y: 14, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 1.1, delay: 1.5, ease: EASE }}>
              WELCOME TO THE <span className="text-ice font-medium">FUTURE</span> OF TECHNOLOGY
            </motion.div>
            <motion.div className="mt-4 hud-label !text-[11px] sm:!text-[12px] !tracking-[0.42em]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 2.2 }}>
              {cfg.department}
            </motion.div>
            <motion.div className="mt-12 flex flex-col items-center gap-5" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 3.0, ease: EASE }}>
              <div className="font-mono text-[11px] tracking-[0.5em] text-steel">WELCOME TO {cfg.eventName.toUpperCase()}</div>
              <button
                onClick={() => { sound.unlock(); sound.play('click'); finish() }}
                className="group sweep relative flex items-center gap-3 rounded-full border border-cyan/40 bg-cyan/10 px-8 py-3.5 font-display text-[12px] font-semibold uppercase tracking-[0.3em] text-white shadow-[0_0_40px_-8px_var(--color-cyan)] backdrop-blur transition hover:bg-cyan/20"
              >
                Enter the Futureverse <ChevronRight size={16} className="transition group-hover:translate-x-1" />
              </button>
            </motion.div>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="absolute right-4 top-4 z-40 sm:right-6 sm:top-6">
        <button onClick={() => { sound.play('click'); finish() }} className="flex items-center gap-2 rounded-full border border-white/15 bg-black/40 px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.3em] text-mist/80 backdrop-blur transition hover:border-white/40 hover:text-white">
          Skip intro <SkipForward size={14} />
        </button>
      </div>
      <div className="absolute bottom-4 left-4 z-40 sm:bottom-6 sm:left-6">
        <button onClick={toggleSound} aria-pressed={soundOn} className="flex items-center gap-2 rounded-full border border-white/15 bg-black/40 px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.3em] text-mist/80 backdrop-blur transition hover:border-white/40 hover:text-white">
          {soundOn ? <Volume2 size={14} /> : <VolumeX size={14} />} {soundOn ? 'Sound on' : 'Enable sound'}
        </button>
      </div>
    </div>
  )
}

function SplitReveal({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  const words = text.split(' ')
  return (
    <h1 className={className} aria-label={text}>
      {words.map((w, wi) => (
        <span key={wi} className="inline-block whitespace-nowrap" aria-hidden>
          {w.split('').map((ch, ci) => (
            <motion.span
              key={ci}
              className="inline-block"
              initial={{ opacity: 0, y: '0.5em', filter: 'blur(10px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.9, ease: EASE, delay: delay + (wi * 6 + ci) * 0.025 }}
            >
              {ch}
            </motion.span>
          ))}
          {wi < words.length - 1 && <span className="inline-block">&nbsp;</span>}
        </span>
      ))}
    </h1>
  )
}

/** Lightweight intro for low-power devices / reduced motion: CSS light and energy line only. */
function LiteIntro({ t }: { t: number }) {
  return (
    <div className="absolute inset-0 bg-[#020308]">
      <div className="absolute left-1/2 top-1/2 h-[60vmin] w-[60vmin] -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-1000" style={{ opacity: Math.min(1, t / 1.2), background: 'radial-gradient(circle, rgba(79,184,255,0.35), transparent 60%)' }} />
      <div className="absolute inset-x-[-40%] bottom-0 h-1/2 floor-grid transition-opacity duration-1000" style={{ opacity: t > 0.8 ? 0.5 : 0 }} />
      <div className="absolute top-1/2 h-px w-full transition-transform duration-[1600ms] ease-out" style={{ transform: `scaleX(${t > 1 ? 1 : 0})`, background: 'linear-gradient(90deg, transparent, #45e3ff, #f1c776, transparent)', boxShadow: '0 0 24px #45e3ff' }} />
    </div>
  )
}
