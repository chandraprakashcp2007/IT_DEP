import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, CheckCircle2, CircleHelp, Lock, Play, Sparkles, Trophy, X, ChevronRight, FileBadge2 } from 'lucide-react'
import { useStore, useProfile } from '../state/store'
import { useNav } from '../nav'
import { loadWorldContent, worldById } from '../games/worlds'
import type { LevelDef, WorldContent, WorldId, WorldMeta } from '../games/types'
import type { Reporter } from '../games/engine/types'
import { LEVEL_CLEAR_BONUS, pointsFor } from '../games/logic/scoring'
import { badgeInfo, isLevelUnlocked, levelKey, summary, worldProgress, type CompletionOutcome } from '../state/progress'
import { LevelBodyView } from '../games/levels'
import { WorldArt, WORLD_ICON } from '../worlds/WorldArt'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { ProgressRing } from '../ui/ProgressRing'
import { BadgeMedal } from '../ui/BadgeMedal'
import { Burst } from '../ui/Burst'
import { Loader } from '../ui/Loader'
import { sound } from '../lib/audio'
import { firstName } from '../lib/name'
import { EASE } from '../ui/motion'

type Phase =
  | { k: 'hub' }
  | { k: 'brief'; level: number }
  | { k: 'countdown'; level: number }
  | { k: 'play'; level: number; run: number }
  | { k: 'done'; level: number; score: number; outcome: CompletionOutcome; flawless: boolean }

const PRAISE = ['Amazing!', 'Brilliant!', 'You are doing great!', 'Keep going!', 'One more challenge!', 'Future technology star!', 'Outstanding!', 'Superb thinking!']
const KIND_LABEL: Record<string, string> = {
  sort: 'Drag & drop', hotspot: 'Investigate', mcq: 'Decide', defense: 'Real-time defense', codebug: 'Debug', binary: 'Binary switches', order: 'Sequence',
  robot: 'Program a rover', match: 'Match pairs', pick: 'Multi-select scan', numpad: 'Holo keypad', memory: 'Memory', ohm: 'Tune the circuit', tiles: 'Rotate tiles', wire: 'Wire a circuit', mixed: 'Mixed challenge',
}

export default function WorldScreen({ worldId, initialLevel }: { worldId: WorldId; initialLevel?: number }) {
  const world = worldById(worldId)!
  const profile = useProfile()
  const { markStarted } = useStore()
  const [content, setContent] = useState<WorldContent | null>(null)
  const [loadError, setLoadError] = useState(false)
  const [phase, setPhase] = useState<Phase>(() =>
    initialLevel !== undefined && isLevelUnlocked(profile, worldId, initialLevel) ? { k: 'brief', level: initialLevel } : { k: 'hub' },
  )

  const load = useCallback(() => {
    setLoadError(false)
    loadWorldContent(worldId).then(setContent).catch(() => setLoadError(true))
  }, [worldId])
  useEffect(() => { load(); markStarted(worldId) }, [load, markStarted, worldId])

  const style = { ['--world' as string]: world.accent, ['--world-2' as string]: world.accent2 } as React.CSSProperties
  const dim = phase.k === 'play' || phase.k === 'countdown'

  return (
    <div className="relative min-h-dvh" style={style}>
      {/* World environment */}
      <div className="fixed inset-0 z-0">
        <motion.div className="absolute inset-0" initial={{ scale: 1.15, opacity: 0 }} animate={{ scale: dim ? 1.08 : 1, opacity: 1 }} transition={{ duration: 1.6, ease: EASE }}>
          <WorldArt id={worldId} />
        </motion.div>
        <div className={`absolute inset-0 transition-colors duration-1000 ${dim ? 'bg-[rgba(3,5,12,0.8)]' : 'bg-[rgba(3,5,12,0.45)]'}`} />
        <div className="absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_40%,transparent,rgba(2,3,8,0.85))]" />
      </div>

      <div className="relative z-10">
        {loadError ? (
          <div className="grid min-h-dvh place-items-center p-6 text-center">
            <div>
              <p className="font-display text-xl text-white">This world could not load. Please check the connection.</p>
              <Button className="mt-5" onClick={load}>Retry</Button>
            </div>
          </div>
        ) : !content ? (
          <Loader label="Entering world" />
        ) : (
          <AnimatePresence mode="wait">
            {phase.k === 'hub' && <Hub key="hub" world={world} content={content} onPick={(l) => setPhase({ k: 'brief', level: l })} />}
            {phase.k === 'brief' && (
              <Briefing key={`b${phase.level}`} world={world} level={content.levels[phase.level]} index={phase.level}
                onStart={() => setPhase({ k: 'countdown', level: phase.level })} onBack={() => setPhase({ k: 'hub' })} />
            )}
            {phase.k === 'countdown' && <Countdown key="cd" onDone={() => setPhase({ k: 'play', level: phase.level, run: Date.now() })} />}
            {phase.k === 'play' && (
              <PlayStage key={`p${phase.run}`} world={world} level={content.levels[phase.level]} index={phase.level}
                onExit={() => setPhase({ k: 'hub' })}
                onDone={(score, outcome, flawless) => setPhase({ k: 'done', level: phase.level, score, outcome, flawless })} />
            )}
            {phase.k === 'done' && (
              <Completion key="done" world={world} index={phase.level} score={phase.score} outcome={phase.outcome} flawless={phase.flawless}
                onNext={() => setPhase(phase.level + 1 < 5 ? { k: 'brief', level: phase.level + 1 } : { k: 'hub' })}
                onHub={() => setPhase({ k: 'hub' })}
                onReplay={() => setPhase({ k: 'brief', level: phase.level })} />
            )}
          </AnimatePresence>
        )}
      </div>
    </div>
  )
}

/* ============================== HUB ============================== */
function Hub({ world, content, onPick }: { world: WorldMeta; content: WorldContent; onPick: (l: number) => void }) {
  const profile = useProfile()
  const { go } = useNav()
  const wp = worldProgress(profile, world.id)
  const Icon = WORLD_ICON[world.id]
  return (
    <motion.div className="mx-auto min-h-dvh max-w-6xl px-4 pb-16 pt-5 sm:px-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.3 } }}>
      <div className="flex items-center justify-between">
        <button onClick={() => { sound.play('click'); go({ name: 'dashboard' }) }} className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/30 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-mist backdrop-blur transition hover:border-white/30 hover:text-white">
          <ArrowLeft size={15} /> All worlds
        </button>
        <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-steel">{wp.points.toLocaleString('en-IN')} pts</div>
      </div>

      <div className="mt-10 grid items-end gap-8 lg:grid-cols-[1fr_auto]">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EASE }}>
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-2xl border border-[var(--world)]/40 bg-[var(--world)]/15 backdrop-blur"><Icon size={22} className="text-[var(--world)]" /></div>
            <div className="hud-label !text-[var(--world)]">World {String(world.index).padStart(2, '0')} · {world.category}</div>
          </div>
          <h1 className="mt-4 font-display text-[clamp(40px,7vw,96px)] font-bold uppercase leading-[0.9] tracking-[-0.02em] text-chrome">{world.title}</h1>
          <p className="mt-4 max-w-xl text-lg text-mist/80">{world.description}</p>
        </motion.div>
        <ProgressRing value={wp.ratio} size={130} stroke={5} color={world.accent}>
          <div className="text-center">
            <div className="font-display text-3xl font-semibold text-white">{wp.completed}<span className="text-lg text-steel">/5</span></div>
            <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-steel">Levels</div>
          </div>
        </ProgressRing>
      </div>

      {/* mission path */}
      <ol className="relative mt-12 grid gap-4 md:grid-cols-5">
        <li aria-hidden className="pointer-events-none absolute left-0 right-0 top-[38px] hidden h-px bg-[linear-gradient(90deg,transparent,var(--world),transparent)] opacity-40 md:block" />
        {content.levels.map((lv, i) => {
          const rec = profile.levels[levelKey(world.id, i)]
          const open = isLevelUnlocked(profile, world.id, i)
          return (
            <motion.li key={lv.id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.08, duration: 0.8, ease: EASE }}>
              <button
                type="button"
                data-testid={`level-${i}`}
                disabled={!open}
                onClick={() => { sound.play('click'); onPick(i) }}
                className={`group relative flex h-full w-full flex-col rounded-[22px] border p-5 text-left backdrop-blur-md transition-all duration-500 ${open ? 'border-white/12 bg-[rgba(6,10,22,0.72)] hover:-translate-y-1 hover:border-[var(--world)]/60 hover:shadow-[0_20px_60px_-20px_var(--world)]' : 'cursor-not-allowed border-white/[0.06] bg-[rgba(6,10,22,0.5)] opacity-55'}`}
              >
                <div className={`relative z-10 grid h-[38px] w-[38px] place-items-center rounded-full border-2 font-mono text-xs font-bold ${rec?.completed ? 'border-ok bg-ok/20 text-ok' : open ? 'border-[var(--world)] bg-[#050812] text-white shadow-[0_0_20px_var(--world)]' : 'border-white/15 bg-[#050812] text-steel'}`}>
                  {rec?.completed ? <CheckCircle2 size={18} /> : open ? String(i + 1).padStart(2, '0') : <Lock size={14} />}
                </div>
                <div className="mt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-steel">Level {String(i + 1).padStart(2, '0')} · {KIND_LABEL[lv.kind]}</div>
                <div className="mt-1.5 font-display text-lg font-semibold leading-tight text-white">{lv.title}</div>
                <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-mist/60">{lv.brief}</p>
                <div className="mt-auto pt-4 font-mono text-[10.5px] uppercase tracking-[0.18em]">
                  {rec?.completed ? (
                    <span className="text-ok">Best {rec.best} pts{rec.flawless ? ' · Flawless' : ''}</span>
                  ) : open ? (
                    <span className="text-[var(--world)] group-hover:text-white">Start mission →</span>
                  ) : (
                    <span className="text-steel">Clear level {i} to unlock</span>
                  )}
                </div>
              </button>
            </motion.li>
          )
        })}
      </ol>
    </motion.div>
  )
}

/* ============================== BRIEFING ============================== */
function Briefing({ world, level, index, onStart, onBack }: { world: WorldMeta; level: LevelDef; index: number; onStart: () => void; onBack: () => void }) {
  return (
    <motion.div className="grid min-h-dvh place-items-center px-4 py-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.04, filter: 'blur(8px)', transition: { duration: 0.4 } }}>
      <motion.div className="edge-glow smoke relative w-full max-w-2xl overflow-hidden rounded-[30px] p-7 text-center sm:p-12"
        initial={{ y: 40, opacity: 0, scale: 0.96 }} animate={{ y: 0, opacity: 1, scale: 1 }} transition={{ duration: 0.9, ease: EASE }}>
        <div className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,var(--world),transparent)]" />
        <div className="hud-label !text-[var(--world)]">{world.title} · Mission {String(index + 1).padStart(2, '0')} of 05</div>
        <h1 className="mt-4 font-display text-[clamp(30px,5vw,52px)] font-bold uppercase leading-[0.95] tracking-[-0.01em] text-white">{level.title}</h1>
        <p className="mx-auto mt-5 max-w-lg text-[17px] leading-relaxed text-mist/85">{level.brief}</p>
        <div className="mx-auto mt-7 max-w-lg rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-left">
          <div className="hud-label mb-1.5 flex items-center gap-2"><CircleHelp size={13} /> How to play</div>
          <p className="text-[14px] leading-relaxed text-mist">{level.instructions}</p>
        </div>
        <div className="mt-3 font-mono text-[10.5px] uppercase tracking-[0.18em] text-steel">+100 per correct answer · +{LEVEL_CLEAR_BONUS} clear bonus · no penalties</div>
        <div className="mt-8 flex flex-col-reverse justify-center gap-3 sm:flex-row">
          <Button variant="quiet" onClick={onBack} icon={<ArrowLeft size={16} />}>Mission map</Button>
          <Button variant="world" size="lg" onClick={() => { sound.unlock(); onStart() }} icon={<Play size={16} fill="currentColor" />} data-autofocus data-testid="start-mission">Start mission</Button>
        </div>
      </motion.div>
    </motion.div>
  )
}

function Countdown({ onDone }: { onDone: () => void }) {
  const reduce = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, [])
  const [n, setN] = useState(3)
  const doneRef = useRef(false)
  useEffect(() => {
    if (reduce) return
    sound.play('scan')
    const t = setInterval(() => setN((x) => x - 1), 520)
    return () => clearInterval(t)
  }, [reduce])
  useEffect(() => {
    if ((reduce || n < 0) && !doneRef.current) { doneRef.current = true; onDone() }
  }, [n, reduce, onDone])
  return (
    <motion.div className="grid min-h-dvh place-items-center" exit={{ opacity: 0 }} aria-live="assertive">
      <AnimatePresence mode="popLayout">
        <motion.div key={n} className="font-display text-[clamp(120px,22vw,260px)] font-bold text-white" style={{ textShadow: '0 0 60px var(--world)' }}
          initial={{ scale: 1.8, opacity: 0, filter: 'blur(12px)' }} animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }} exit={{ scale: 0.6, opacity: 0 }} transition={{ duration: 0.4, ease: EASE }}>
          {n > 0 ? n : 'GO'}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  )
}

/* ============================== PLAY (HUD) ============================== */
interface Feedback { id: number; ok: boolean; text: string; points?: number }

function PlayStage({ world, level, index, onExit, onDone }: {
  world: WorldMeta; level: LevelDef; index: number; onExit: () => void; onDone: (score: number, outcome: CompletionOutcome, flawless: boolean) => void
}) {
  const profile = useProfile()
  const { completeLevel } = useStore()
  const [score, setScore] = useState(0)
  const [prog, setProg] = useState(0)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [pulse, setPulse] = useState<{ id: number; ok: boolean } | null>(null)
  const [helpOpen, setHelpOpen] = useState(false)
  const [exitOpen, setExitOpen] = useState(false)
  const scoreRef = useRef(0)
  const mistakes = useRef(0)
  const finished = useRef(false)
  const fbTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [baseTotal] = useState(() => summary(profile).points)

  const show = useCallback((f: Omit<Feedback, 'id'>) => {
    const id = Date.now() + Math.random()
    setFeedback({ ...f, id })
    setPulse({ id, ok: f.ok })
    clearTimeout(fbTimer.current)
    fbTimer.current = setTimeout(() => setFeedback((x) => (x?.id === id ? null : x)), f.ok ? 3600 : 6500)
  }, [])
  useEffect(() => () => clearTimeout(fbTimer.current), [])

  const report = useMemo<Reporter>(() => ({
    correct: ({ firstTry = true, points, note } = {}) => {
      const pts = pointsFor(firstTry, points)
      scoreRef.current += pts
      setScore(scoreRef.current)
      sound.play('correct')
      show({ ok: true, text: note ?? PRAISE[Math.floor(Math.random() * PRAISE.length)], points: pts })
    },
    wrong: (text) => {
      mistakes.current += 1
      sound.play('wrong')
      show({ ok: false, text })
    },
    progress: (d, t) => setProg(t ? d / t : 0),
    complete: () => {
      if (finished.current) return
      finished.current = true
      const final = scoreRef.current + LEVEL_CLEAR_BONUS
      const flawless = mistakes.current === 0
      const outcome = completeLevel(world.id, index, final, flawless)
      if (outcome) onDone(final, outcome, flawless)
    },
  }), [show, completeLevel, world.id, index, onDone])

  return (
    <motion.div className="flex min-h-dvh flex-col" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.3 } }}>
      {/* Edge pulse feedback */}
      <AnimatePresence>
        {pulse && (
          <motion.div key={pulse.id} className="pointer-events-none fixed inset-0 z-50"
            style={{ boxShadow: pulse.ok ? 'inset 0 0 120px 10px rgba(61,245,192,0.35)' : 'inset 0 0 120px 10px rgba(255,93,115,0.28)' }}
            initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0] }} transition={{ duration: 0.9 }} onAnimationComplete={() => setPulse(null)} />
        )}
      </AnimatePresence>

      {/* Top HUD */}
      <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[rgba(3,5,12,0.72)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:gap-5 sm:px-6">
          <button onClick={() => setExitOpen(true)} aria-label="Leave mission" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 text-mist transition hover:border-white/30 hover:text-white"><X size={18} /></button>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-2 truncate">
              <span className="hidden font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--world)] sm:inline">{world.title}</span>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-steel">Level {String(index + 1).padStart(2, '0')}/05</span>
            </div>
            <div className="truncate font-display text-[15px] font-semibold text-white sm:text-base">{level.title}</div>
            <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/[0.08]" role="progressbar" aria-valuenow={Math.round(prog * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Mission progress">
              <motion.div className="h-full rounded-full bg-[linear-gradient(90deg,var(--world-2),var(--world))] shadow-[0_0_10px_var(--world)]" animate={{ width: `${prog * 100}%` }} transition={{ duration: 0.6, ease: EASE }} />
            </div>
          </div>
          <div className="text-right">
            <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-steel">Score</div>
            <motion.div key={score} initial={{ scale: 1.3, color: '#3df5c0' }} animate={{ scale: 1, color: '#ffffff' }} className="font-display text-xl font-semibold tabular-nums" data-testid="hud-score">{score}</motion.div>
          </div>
          <div className="hidden text-right sm:block">
            <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-steel">Total</div>
            <div className="font-display text-xl font-semibold tabular-nums text-white/70">{(baseTotal + score).toLocaleString('en-IN')}</div>
          </div>
        </div>
      </header>

      {/* Gameplay */}
      <div className="flex flex-1 items-start justify-center px-4 py-8 sm:px-6 sm:py-10">
        <LevelBodyView body={level} report={report} accent={world.accent} />
      </div>

      {/* Bottom bar + feedback */}
      <footer className="sticky bottom-0 z-30 border-t border-white/[0.06] bg-[rgba(3,5,12,0.78)] backdrop-blur-xl">
        <AnimatePresence>
          {feedback && (
            <motion.div key={feedback.id} role="status" aria-live="polite" data-testid={feedback.ok ? 'feedback-ok' : 'feedback-bad'}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} transition={{ duration: 0.35, ease: EASE }}
              className="absolute bottom-full left-1/2 mb-3 w-[min(640px,calc(100vw-24px))] -translate-x-1/2">
              <div className={`flex items-start gap-3 rounded-2xl border p-4 shadow-2xl backdrop-blur-xl ${feedback.ok ? 'border-ok/40 bg-[rgba(6,30,28,0.94)]' : 'border-warn/40 bg-[rgba(36,10,18,0.94)]'}`}>
                <div className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${feedback.ok ? 'bg-ok/20 text-ok' : 'bg-warn/20 text-warn'}`}>{feedback.ok ? <Sparkles size={18} /> : <CircleHelp size={18} />}</div>
                <div className="min-w-0 flex-1">
                  <div className={`font-display text-sm font-semibold ${feedback.ok ? 'text-ok' : 'text-[#ffb3bf]'}`}>{feedback.ok ? `Correct${feedback.points ? `  +${feedback.points}` : ''}` : 'Not quite, and that’s okay!'}</div>
                  <p className="mt-0.5 text-[14px] leading-snug text-white/90">{feedback.text}</p>
                </div>
                <button onClick={() => setFeedback(null)} aria-label="Dismiss" className="text-white/40 hover:text-white"><X size={16} /></button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
          <p className="line-clamp-2 flex-1 text-[13px] text-mist/70">{level.instructions}</p>
          <Button variant="quiet" size="sm" icon={<CircleHelp size={15} />} onClick={() => setHelpOpen(true)}>Hint</Button>
        </div>
      </footer>

      <Modal open={helpOpen} onClose={() => setHelpOpen(false)} title="How to play">
        <div className="hud-label !text-[var(--world)]">Mission help</div>
        <h2 className="mt-2 font-display text-2xl font-semibold text-white">{level.title}</h2>
        <p className="mt-3 text-[15px] leading-relaxed text-mist">{level.brief}</p>
        <p className="mt-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-[15px] leading-relaxed text-white">{level.instructions}</p>
        <p className="mt-3 text-sm text-mist/70">Wrong answers never cost points. Read the feedback, think, and try again!</p>
        <Button className="mt-6 w-full" onClick={() => setHelpOpen(false)}>Back to mission</Button>
      </Modal>
      <Modal open={exitOpen} onClose={() => setExitOpen(false)} title="Leave mission">
        <h2 className="font-display text-2xl font-semibold text-white">Leave this mission?</h2>
        <p className="mt-3 text-sm text-mist/75">Your progress in this level will reset, but all completed levels stay saved.</p>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="quiet" onClick={() => setExitOpen(false)} data-autofocus>Keep playing</Button>
          <Button variant="world" onClick={() => { setExitOpen(false); onExit() }}>Leave mission</Button>
        </div>
      </Modal>
    </motion.div>
  )
}

/* ============================== COMPLETION ============================== */
function Completion({ world, index, score, outcome, flawless, onNext, onHub, onReplay }: {
  world: WorldMeta; index: number; score: number; outcome: CompletionOutcome; flawless: boolean; onNext: () => void; onHub: () => void; onReplay: () => void
}) {
  const profile = useProfile()
  const { go } = useNav()
  const s = summary(profile)
  const wp = worldProgress(profile, world.id)
  const mastered = outcome.worldCompleted
  const praise = useMemo(() => PRAISE[Math.floor(Math.random() * PRAISE.length)], [])
  const [stage, setStage] = useState<'level' | 'world'>('level')
  useEffect(() => { sound.play(mastered ? 'achievement' : 'level') }, [mastered])
  const colors = useMemo(() => [world.accent, world.accent2, '#ffffff', '#d8b36a'], [world])
  const extraBadges = outcome.newBadges.filter((b) => b !== world.badge.id && b !== 'grand-master')

  if (stage === 'world') {
    return (
      <motion.div key="world" className="relative grid min-h-dvh place-items-center overflow-hidden px-4 py-12" initial={{ opacity: 0 }} animate={{ opacity: 1 }} data-testid="world-mastered">
        <Burst colors={colors} count={220} spread={1.3} />
        <Rays />
        <div className="relative text-center">
          <motion.div initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 120, damping: 12, delay: 0.3 }} className="mx-auto w-fit">
            <BadgeMedal id={world.badge.id} earned size={150} />
          </motion.div>
          <motion.div className="hud-label mt-8 !text-gold" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>Badge unlocked · {world.badge.name}</motion.div>
          <motion.h1 className="mt-4 font-display text-[clamp(30px,5.5vw,72px)] font-bold uppercase leading-[0.95] text-chrome"
            initial={{ opacity: 0, y: 20, letterSpacing: '0.2em' }} animate={{ opacity: 1, y: 0, letterSpacing: '0em' }} transition={{ duration: 1.2, delay: 1, ease: EASE }}>
            You have mastered<br />this world.
          </motion.h1>
          <motion.p className="mt-5 font-display text-lg uppercase tracking-[0.3em] text-[var(--world)]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }}>
            Game completed! You are a technology champion!
          </motion.p>
          <motion.p className="mt-2 text-mist/70" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.8 }}>{world.badge.line}</motion.p>
          <motion.div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.1 }}>
            {s.eligible ? (
              <Button variant="gold" size="lg" icon={<FileBadge2 size={18} />} onClick={() => go({ name: 'certificate' })} data-testid="claim-certificate">Claim my certificate</Button>
            ) : (
              <Button variant="world" size="lg" iconRight={<ChevronRight size={18} />} onClick={() => go({ name: 'dashboard' })} data-testid="next-world">Next world</Button>
            )}
            <Button variant="ghost" onClick={onHub}>World map</Button>
          </motion.div>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div key="level" className="relative grid min-h-dvh place-items-center overflow-hidden px-4 py-12" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      {/* luminous energy wave */}
      <motion.div className="pointer-events-none absolute inset-y-0 w-[40vw] bg-[linear-gradient(90deg,transparent,var(--world),transparent)] opacity-40 blur-2xl"
        initial={{ left: '-40vw' }} animate={{ left: '110vw' }} transition={{ duration: 1.6, ease: 'easeInOut' }} />
      <Burst colors={colors} count={150} />
      <motion.div className="edge-glow smoke relative w-full max-w-xl rounded-[30px] p-7 text-center sm:p-10"
        initial={{ scale: 0.9, opacity: 0, y: 30 }} animate={{ scale: 1, opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 0.2 }} data-testid="level-complete">
        <div className="hud-label !text-ok">Mission completed</div>
        <h1 className="mt-3 font-display text-[clamp(30px,5vw,48px)] font-bold uppercase leading-none tracking-[-0.01em] text-white">Level {String(index + 1).padStart(2, '0')} completed!</h1>
        <p className="mt-4 break-words font-display text-lg font-medium uppercase tracking-[0.12em] text-ice">Excellent work, {firstName(profile.name)}!</p>
        <div className="my-8 flex items-center justify-center gap-6 sm:gap-10">
          <ProgressRing value={wp.ratio} size={120} stroke={5} color={world.accent} delay={0.6}>
            <div className="text-center">
              <div className="font-display text-2xl font-semibold text-white">{wp.completed}/5</div>
              <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-steel">Levels</div>
            </div>
          </ProgressRing>
          <div className="text-left">
            <motion.div className="font-display text-5xl font-bold tabular-nums text-ok" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.7, type: 'spring' }}>+{score}</motion.div>
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-steel">Points earned</div>
            <div className="mt-3 font-display text-xl font-semibold tabular-nums text-white">{s.points.toLocaleString('en-IN')}</div>
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-steel">Total score</div>
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <span className="rounded-full border border-[var(--world)]/40 bg-[var(--world)]/10 px-4 py-1.5 font-display text-sm font-semibold text-white">{praise}</span>
          {flawless && <span className="flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-4 py-1.5 font-display text-sm font-semibold text-gold"><Trophy size={14} /> Flawless</span>}
          {extraBadges.map((b) => (
            <span key={b} className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.15em] text-white"><Sparkles size={12} /> Badge: {badgeInfo(b)?.name}</span>
          ))}
        </div>
        {!mastered && index + 1 < 5 && <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.2em] text-steel">Next level unlocked · {world.levelTitles[index + 1]}</p>}
        <div className="mt-8 flex flex-col-reverse justify-center gap-3 sm:flex-row">
          <Button variant="quiet" onClick={onReplay}>Replay</Button>
          {mastered ? (
            <Button variant="gold" size="lg" onClick={() => setStage('world')} iconRight={<ChevronRight size={18} />} data-testid="continue-reward">Claim world reward</Button>
          ) : index + 1 < 5 ? (
            <Button variant="world" size="lg" onClick={onNext} iconRight={<ChevronRight size={18} />} data-testid="next-level">Next level</Button>
          ) : (
            <Button variant="world" size="lg" onClick={onHub} data-testid="mission-map">Mission map</Button>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}

function Rays() {
  return (
    <div className="pointer-events-none absolute inset-0 grid place-items-center" aria-hidden>
      <div className="h-[140vmax] w-[140vmax] anim-spin-slow opacity-30"
        style={{ background: 'repeating-conic-gradient(from 0deg, var(--world) 0deg 4deg, transparent 4deg 18deg)', maskImage: 'radial-gradient(circle, black 0%, transparent 55%)', WebkitMaskImage: 'radial-gradient(circle, black 0%, transparent 55%)' }} />
    </div>
  )
}
