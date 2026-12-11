import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowUp, Bug, Flag, Lightbulb, Play, RotateCcw, RotateCw, Trash2, Undo2 } from 'lucide-react'
import type { LevelProps } from '../engine/types'
import { shuffle, fromBits } from '../logic/scoring'
import { runRobot, type Cmd, type RobotState } from '../logic/robot'
import { CodeLine, ContinueButton, StageTitle } from './common'

/* ---------------------------- Find the bug ---------------------------- */
export function CodeBugLevel({ body, report }: LevelProps<'codebug'>) {
  const [si, setSi] = useState(0)
  const [tries, setTries] = useState<number[]>([])
  const [solved, setSolved] = useState(false)
  const s = body.snippets[si]
  useEffect(() => { report.progress(si, body.snippets.length) }, [si]) // eslint-disable-line react-hooks/exhaustive-deps
  const tap = (i: number) => {
    if (solved || tries.includes(i)) return
    if (i === s.bug) { setSolved(true); report.correct({ firstTry: tries.length === 0, note: s.why }) }
    else { setTries([...tries, i]); report.wrong(tries.length >= 1 ? `Hint: ${s.why}` : 'That line looks fine. Read the others carefully!') }
  }
  const next = () => {
    if (si + 1 >= body.snippets.length) { report.progress(body.snippets.length, body.snippets.length); report.complete(); return }
    setSi(si + 1); setTries([]); setSolved(false)
  }
  return (
    <div className="mx-auto w-full max-w-2xl">
      <StageTitle kicker={`Bug hunt ${si + 1} of ${body.snippets.length}`}>{s.title}: which line has the bug?</StageTitle>
      <AnimatePresence mode="wait">
        <motion.div key={si} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="overflow-hidden rounded-[22px] border border-[var(--world)]/30 bg-[#070816]/95 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)]">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
            <div className="flex items-center gap-1.5">{['#ff5d73', '#f1c776', '#3df5c0'].map((c) => <span key={c} className="h-2.5 w-2.5 rounded-full" style={{ background: c }} />)}</div>
            <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-steel"><Bug size={13} /> debugger.py</span>
          </div>
          <div className="p-2 sm:p-3">
            {s.lines.map((l, i) => {
              const isBug = solved && i === s.bug
              const miss = tries.includes(i)
              return (
                <div key={i}>
                  <button type="button" data-testid={`line-${i}`} onClick={() => tap(i)}
                    className={`flex w-full items-center rounded-xl px-3 py-3 text-left font-mono text-[14px] transition sm:text-[15px] ${isBug ? 'bg-warn/15 ring-1 ring-warn/60' : miss ? 'bg-white/[0.03] opacity-50' : 'hover:bg-[var(--world)]/10'}`}>
                    <span className="mr-4 w-5 select-none text-right text-steel/50">{i + 1}</span>
                    <code className={`whitespace-pre text-mist ${isBug ? 'line-through decoration-warn/80' : ''}`}><CodeLine text={l} /></code>
                    {isBug && <Bug size={16} className="ml-auto text-warn" />}
                  </button>
                  {isBug && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mx-3 mb-1 flex items-center rounded-xl bg-ok/10 px-3 py-3 font-mono text-[14px] ring-1 ring-ok/50 sm:text-[15px]">
                      <span className="mr-4 w-5 text-right text-ok">+</span><code className="whitespace-pre text-white"><CodeLine text={s.fix} /></code>
                    </motion.div>
                  )}
                </div>
              )
            })}
          </div>
        </motion.div>
      </AnimatePresence>
      {solved && <ContinueButton onClick={next} label={si + 1 >= body.snippets.length ? 'Finish level' : 'Next program'} />}
    </div>
  )
}

/* ---------------------------- Binary switches ---------------------------- */
export function BinaryLevel({ body, report }: LevelProps<'binary'>) {
  const [ti, setTi] = useState(0)
  const [bits, setBits] = useState<number[]>(() => Array(body.bits).fill(0))
  const [solved, setSolved] = useState(false)
  const target = body.targets[ti]
  const value = fromBits(bits)
  useEffect(() => { report.progress(ti, body.targets.length) }, [ti]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!solved && value === target) {
      setSolved(true)
      report.correct({ firstTry: true, note: `${target} in binary is ${bits.join('').replace(/^0+(?=.)/, '')}.` })
    }
  }, [value]) // eslint-disable-line react-hooks/exhaustive-deps
  const next = () => {
    if (ti + 1 >= body.targets.length) { report.progress(body.targets.length, body.targets.length); report.complete(); return }
    setTi(ti + 1); setBits(Array(body.bits).fill(0)); setSolved(false)
  }
  return (
    <div className="mx-auto w-full max-w-3xl text-center">
      <StageTitle kicker={`Number ${ti + 1} of ${body.targets.length}`}>Build this number in binary</StageTitle>
      <div className="mb-8 flex items-end justify-center gap-6">
        <div>
          <div className="hud-label !text-steel">Target</div>
          <div className="font-display text-7xl font-bold tabular-nums text-white" data-testid="binary-target">{target}</div>
        </div>
        <div className="mb-3 font-display text-3xl text-steel">=</div>
        <div>
          <div className="hud-label !text-steel">Your value</div>
          <motion.div key={value} initial={{ scale: 1.15 }} animate={{ scale: 1 }} className={`font-display text-7xl font-bold tabular-nums ${value === target ? 'text-ok' : value > target ? 'text-[#ffb547]' : 'text-[var(--world)]'}`}>{value}</motion.div>
        </div>
      </div>
      <div className="mx-auto grid max-w-2xl gap-2 sm:gap-3" style={{ gridTemplateColumns: `repeat(${body.bits}, minmax(0,1fr))` }}>
        {bits.map((b, i) => {
          const place = 2 ** (body.bits - 1 - i)
          return (
            <button key={i} type="button" data-testid={`bit-${place}`} aria-pressed={!!b} aria-label={`Bit worth ${place}, ${b ? 'on' : 'off'}`} disabled={solved}
              onClick={() => setBits(bits.map((x, j) => (j === i ? 1 - x : x)))}
              className={`group flex flex-col items-center gap-2 rounded-2xl border px-1 py-4 transition-all duration-300 ${b ? 'border-[var(--world)] bg-[var(--world)]/15 shadow-[0_0_30px_-8px_var(--world)]' : 'border-white/10 bg-white/[0.03] hover:border-white/30'}`}>
              <span className="font-mono text-[11px] text-steel">{place}</span>
              <span className={`relative h-14 w-8 rounded-full border transition ${b ? 'border-[var(--world)] bg-[var(--world)]/30' : 'border-white/20 bg-black/40'}`}>
                <span className={`absolute left-1/2 h-6 w-6 -translate-x-1/2 rounded-full transition-all duration-300 ${b ? 'top-1 bg-white shadow-[0_0_14px_var(--world)]' : 'top-[26px] bg-white/30'}`} />
              </span>
              <span className={`font-display text-2xl font-bold ${b ? 'text-white' : 'text-white/30'}`}>{b}</span>
            </button>
          )
        })}
      </div>
      <p className="mt-5 text-[13px] text-mist/60">Each ON switch adds its value. Over the target? Switch one off.</p>
      {solved && <ContinueButton onClick={next} label={ti + 1 >= body.targets.length ? 'Finish level' : 'Next number'} />}
    </div>
  )
}

/* ---------------------------- Algorithm ordering ---------------------------- */
export function OrderLevel({ body, report }: LevelProps<'order'>) {
  const [ri, setRi] = useState(0)
  const round = body.rounds[ri]
  const pool = useMemo(() => {
    let s = shuffle(round.steps)
    while (s.every((x, i) => x === round.steps[i])) s = shuffle(round.steps)
    return s
  }, [round])
  const [seq, setSeq] = useState<string[]>([])
  const [badFrom, setBadFrom] = useState<number | null>(null)
  const [attempts, setAttempts] = useState(0)
  const [solved, setSolved] = useState(false)
  useEffect(() => { report.progress(ri, body.rounds.length) }, [ri]) // eslint-disable-line react-hooks/exhaustive-deps
  const add = (s: string) => { if (!solved && !seq.includes(s)) { setSeq([...seq, s]); setBadFrom(null) } }
  const remove = (i: number) => { if (!solved) { setSeq(seq.filter((_, j) => j !== i)); setBadFrom(null) } }
  const run = () => {
    const firstBad = seq.findIndex((s, i) => s !== round.steps[i])
    if (firstBad === -1) { setSolved(true); report.correct({ firstTry: attempts === 0, note: round.why }) }
    else { setAttempts(attempts + 1); setBadFrom(firstBad); report.wrong(`Step ${firstBad + 1} is out of place. What must happen before it?`) }
  }
  const next = () => {
    if (ri + 1 >= body.rounds.length) { report.progress(body.rounds.length, body.rounds.length); report.complete(); return }
    setRi(ri + 1); setSeq([]); setBadFrom(null); setAttempts(0); setSolved(false)
  }
  return (
    <div className="mx-auto w-full max-w-4xl">
      <StageTitle kicker={`Algorithm ${ri + 1} of ${body.rounds.length}`}>{round.prompt}</StageTitle>
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <div className="hud-label mb-3">Available steps</div>
          <div className="space-y-2">
            {pool.map((s) => {
              const used = seq.includes(s)
              return (
                <button key={s} type="button" data-testid={`step-${s}`} disabled={used || solved} onClick={() => add(s)}
                  className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-left font-display text-[15px] transition ${used ? 'border-white/5 bg-transparent text-white/20' : 'border-white/12 bg-white/[0.04] text-white hover:border-[var(--world)] hover:bg-[var(--world)]/10'}`}>
                  <span className="h-2 w-2 rounded-full bg-[var(--world)]" style={{ opacity: used ? 0.2 : 1 }} /> {s}
                </button>
              )
            })}
          </div>
        </div>
        <div>
          <div className="hud-label mb-3">Your algorithm</div>
          <ol className="space-y-2">
            {round.steps.map((_, i) => {
              const s = seq[i]
              const bad = badFrom !== null && i >= badFrom && s
              return (
                <li key={i}>
                  <button type="button" disabled={!s || solved} onClick={() => remove(i)} data-testid={`slot-${i}`}
                    className={`flex min-h-[52px] w-full items-center gap-3 rounded-xl border px-4 py-3 text-left font-display text-[15px] transition ${solved ? 'border-ok/50 bg-ok/10 text-white' : bad ? 'border-warn/50 bg-warn/10 text-white' : s ? 'border-[var(--world)]/50 bg-[var(--world)]/10 text-white hover:border-white/40' : 'border-dashed border-white/12 text-white/25'}`}>
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-white/15 font-mono text-xs text-steel">{i + 1}</span>
                    {s ?? 'Tap a step'}
                    {s && !solved && <Undo2 size={14} className="ml-auto text-steel" />}
                  </button>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
      <div className="mt-6 flex justify-center">
        {solved ? <ContinueButton onClick={next} label={ri + 1 >= body.rounds.length ? 'Finish level' : 'Next algorithm'} /> : (
          <button type="button" data-testid="run-order" disabled={seq.length !== round.steps.length} onClick={run}
            className="sweep flex h-12 items-center gap-2 rounded-2xl bg-[linear-gradient(180deg,#fff,var(--world))] px-7 font-display text-[12px] font-semibold uppercase tracking-[0.2em] text-[#050a12] disabled:opacity-35">
            <Play size={15} fill="currentColor" /> Run algorithm
          </button>
        )}
      </div>
    </div>
  )
}

/* ---------------------------- Program the rover ---------------------------- */
const CMD_META: Record<Cmd, { label: string; icon: typeof ArrowUp }> = {
  F: { label: 'Forward', icon: ArrowUp }, L: { label: 'Turn left', icon: RotateCcw }, R: { label: 'Turn right', icon: RotateCw },
}

export function RobotLevel({ body, report }: LevelProps<'robot'>) {
  const [pi, setPi] = useState(0)
  const p = body.puzzles[pi]
  const [prog, setProg] = useState<Cmd[]>([])
  const [bot, setBot] = useState<RobotState>(p.start)
  const [angle, setAngle] = useState(p.start.dir * 90)
  const [running, setRunning] = useState(false)
  const [crash, setCrash] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const [solved, setSolved] = useState(false)
  const [hint, setHint] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>[]>([])
  useEffect(() => { report.progress(pi, body.puzzles.length) }, [pi]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => timer.current.forEach(clearTimeout), [])

  const run = () => {
    if (!prog.length || running) return
    const res = runRobot(p, prog)
    setRunning(true); setCrash(false)
    const step = matchMedia('(prefers-reduced-motion: reduce)').matches ? 120 : 420
    let a = p.start.dir * 90
    res.states.forEach((s, i) => {
      if (i > 0) { const d = (s.dir - res.states[i - 1].dir + 4) % 4; a += d === 1 ? 90 : d === 3 ? -90 : 0 }
      const ang = a
      timer.current.push(setTimeout(() => { setBot(s); setAngle(ang) }, i * step))
    })
    timer.current.push(setTimeout(() => {
      setRunning(false)
      if (res.result === 'goal') { setSolved(true); report.correct({ firstTry: attempts === 0, note: 'Program executed perfectly. Target reached!' }) }
      else {
        setAttempts(attempts + 1)
        if (res.result === 'crash') { setCrash(true); report.wrong(`Bump! The rover hit an obstacle on command ${(res.crashAt ?? 0) + 1}. Edit your program and run again.`) }
        else report.wrong('The rover stopped before the target. Add more commands!')
      }
    }, res.states.length * step + 150))
  }
  const reset = () => { if (!running) { setBot(p.start); setAngle(p.start.dir * 90); setCrash(false) } }
  const add = (c: Cmd) => { if (!running && !solved && prog.length < p.maxSteps) { setProg([...prog, c]); reset() } }
  const next = () => {
    if (pi + 1 >= body.puzzles.length) { report.progress(body.puzzles.length, body.puzzles.length); report.complete(); return }
    const np = body.puzzles[pi + 1]
    setPi(pi + 1); setProg([]); setBot(np.start); setAngle(np.start.dir * 90); setSolved(false); setAttempts(0); setCrash(false); setHint(false)
  }
  const walls = new Set(p.walls.map(([x, y]) => `${x},${y}`))
  return (
    <div className="mx-auto w-full max-w-5xl">
      <StageTitle kicker={`Mission ${pi + 1} of ${body.puzzles.length}`}>Program the rover to reach the target</StageTitle>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="relative mx-auto aspect-square w-full max-w-[420px] rounded-[22px] border border-[var(--world)]/30 bg-[#070816]/90 p-2 shadow-[0_30px_70px_-30px_rgba(0,0,0,0.9)]">
          <div className="grid h-full w-full" style={{ gridTemplateColumns: `repeat(${p.size},1fr)`, gridTemplateRows: `repeat(${p.size},1fr)` }}>
            {Array.from({ length: p.size * p.size }, (_, i) => {
              const x = i % p.size, y = Math.floor(i / p.size)
              const isWall = walls.has(`${x},${y}`)
              const isGoal = p.goal.x === x && p.goal.y === y
              return (
                <div key={i} className="p-[3px]">
                  <div className={`relative h-full w-full rounded-lg ${isWall ? 'bg-[repeating-linear-gradient(45deg,#2a1e3d_0_6px,#1a1328_6px_12px)] ring-1 ring-[#ff5d73]/30' : 'bg-white/[0.035] ring-1 ring-white/5'}`}>
                    {isGoal && <div className="absolute inset-1.5 grid place-items-center rounded-md bg-ok/15 ring-1 ring-ok/60"><Flag size={18} className="text-ok anim-pulse" /></div>}
                  </div>
                </div>
              )
            })}
          </div>
          <motion.div
            className="pointer-events-none absolute grid place-items-center"
            style={{ width: `calc((100% - 16px) / ${p.size})`, height: `calc((100% - 16px) / ${p.size})`, left: 8, top: 8 }}
            animate={{ x: `${bot.x * 100}%`, y: `${bot.y * 100}%`, rotate: angle }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className={`relative grid h-[70%] w-[70%] place-items-center rounded-xl border-2 ${crash ? 'border-warn bg-warn/30' : 'border-white bg-[var(--world)]/40'} shadow-[0_0_24px_var(--world)]`}>
              <ArrowUp size={20} className="text-white" strokeWidth={3} />
            </div>
          </motion.div>
        </div>

        <div>
          <div className="hud-label mb-3">Commands</div>
          <div className="grid grid-cols-3 gap-2">
            {(['F', 'L', 'R'] as Cmd[]).map((c) => {
              const M = CMD_META[c]
              return (
                <button key={c} type="button" data-testid={`cmd-${c}`} onClick={() => add(c)} disabled={running || solved || prog.length >= p.maxSteps}
                  className="flex flex-col items-center gap-1.5 rounded-2xl border border-white/12 bg-white/[0.04] py-4 font-display text-[12px] font-semibold uppercase tracking-[0.12em] text-white transition hover:border-[var(--world)] hover:bg-[var(--world)]/10 disabled:opacity-40">
                  <M.icon size={22} className="text-[var(--world)]" /> {M.label}
                </button>
              )
            })}
          </div>
          <div className="mt-5 flex items-center justify-between">
            <div className="hud-label">Program · {prog.length}/{p.maxSteps}</div>
            <div className="flex gap-1">
              <button type="button" onClick={() => setHint(!hint)} className="rounded-lg p-2 text-steel hover:bg-white/5 hover:text-[#f1c776]" aria-label="Show hint"><Lightbulb size={16} /></button>
              <button type="button" data-testid="undo-cmd" onClick={() => { if (!running && !solved) { setProg(prog.slice(0, -1)); reset() } }} className="rounded-lg p-2 text-steel hover:bg-white/5 hover:text-white" aria-label="Remove last command"><Undo2 size={16} /></button>
              <button type="button" data-testid="clear-cmd" onClick={() => { if (!running && !solved) { setProg([]); reset() } }} className="rounded-lg p-2 text-steel hover:bg-white/5 hover:text-white" aria-label="Clear program"><Trash2 size={16} /></button>
            </div>
          </div>
          {hint && <p className="mt-2 rounded-xl border border-[#f1c776]/30 bg-[#f1c776]/10 px-4 py-3 text-[13px] text-[#f8e2b4]">{p.hint}</p>}
          <div className="mt-3 flex min-h-[64px] flex-wrap gap-2 rounded-2xl border border-dashed border-white/12 bg-black/30 p-3 font-mono text-[12px]" aria-live="polite" data-testid="program">
            {prog.length === 0 && <span className="self-center text-white/30">Add commands above…</span>}
            {prog.map((c, i) => {
              const M = CMD_META[c]
              return <span key={i} className="flex items-center gap-1 rounded-lg bg-[var(--world)]/15 px-2.5 py-1.5 text-white ring-1 ring-[var(--world)]/40"><span className="text-steel">{i + 1}</span><M.icon size={13} /></span>
            })}
          </div>
          <div className="mt-5">
            {solved ? <ContinueButton onClick={next} label={pi + 1 >= body.puzzles.length ? 'Finish level' : 'Next mission'} /> : (
              <button type="button" data-testid="run-robot" onClick={run} disabled={!prog.length || running}
                className="sweep flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(180deg,#fff,var(--world))] font-display text-[12px] font-semibold uppercase tracking-[0.2em] text-[#050a12] disabled:opacity-35">
                <Play size={15} fill="currentColor" /> {running ? 'Executing…' : 'Run program'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
