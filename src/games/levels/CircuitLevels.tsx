import { motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { Check, Lock, RotateCcw, Zap } from 'lucide-react'
import type { LevelProps } from '../engine/types'
import { shuffle, current } from '../logic/scoring'
import { initialRotations, isFixed, isLit, openings, powered } from '../logic/tiles'
import { checkSeriesLoop, terminalsOf, type Wire } from '../logic/wire'
import type { WireComponent } from '../types'
import { ContinueButton, StageTitle } from './common'
import { Art } from './art'

/* ---------------------------- Matching ---------------------------- */
export function MatchLevel({ body, report }: LevelProps<'match'>) {
  const rights = useMemo(() => shuffle(body.pairs.map((p, i) => ({ text: p.right, i }))), [body])
  const [matched, setMatched] = useState<Set<number>>(new Set())
  const [left, setLeft] = useState<number | null>(null)
  const [right, setRight] = useState<number | null>(null)
  const [flash, setFlash] = useState<[number, number] | null>(null)
  const [missed, setMissed] = useState<Set<number>>(new Set())
  useEffect(() => { report.progress(matched.size, body.pairs.length) }, [matched.size]) // eslint-disable-line react-hooks/exhaustive-deps

  const attempt = (l: number, r: number) => {
    setLeft(null); setRight(null)
    if (l === r) {
      const m = new Set(matched).add(l)
      setMatched(m)
      report.correct({ firstTry: !missed.has(l), note: body.pairs[l].why })
      if (m.size === body.pairs.length) setTimeout(() => report.complete(), 900)
    } else {
      setMissed(new Set(missed).add(l))
      setFlash([l, r]); setTimeout(() => setFlash(null), 650)
      report.wrong('Not a match. Look closely at its shape and try another pairing!')
    }
  }
  const pickL = (i: number) => { if (matched.has(i)) return; if (right !== null) attempt(i, right); else setLeft(left === i ? null : i) }
  const pickR = (i: number) => { if (matched.has(i)) return; if (left !== null) attempt(left, i); else setRight(right === i ? null : i) }
  const symbolMode = body.pairs.every((p) => p.art?.startsWith('sym-'))

  return (
    <div className="mx-auto w-full max-w-4xl">
      <StageTitle kicker={`${matched.size} of ${body.pairs.length} matched`}>{body.prompt}</StageTitle>
      <div className="grid grid-cols-2 gap-3 sm:gap-6">
        <div className={`grid gap-3 ${symbolMode ? 'grid-cols-1 sm:grid-cols-2' : ''}`}>
          {body.pairs.map((p, i) => {
            const done = matched.has(i), sel = left === i, bad = flash?.[0] === i
            return (
              <motion.button key={i} type="button" data-testid={`left-${i}`} onClick={() => pickL(i)} disabled={done}
                animate={bad ? { x: [0, -6, 6, 0] } : {}}
                aria-label={symbolMode ? `Symbol ${i + 1}` : p.left}
                className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition ${done ? 'border-ok/50 bg-ok/10' : bad ? 'border-warn/60 bg-warn/10' : sel ? 'border-[var(--world)] bg-[var(--world)]/15 shadow-[0_0_30px_-10px_var(--world)]' : 'border-white/10 bg-white/[0.03] hover:border-white/30'}`}>
                {p.art && <span className={`grid shrink-0 place-items-center rounded-xl bg-black/30 ${symbolMode ? 'h-16 w-full text-white' : 'h-14 w-14 text-[var(--world)]'}`}><Art k={p.art} className={symbolMode ? 'h-12 w-24' : 'h-11 w-11'} /></span>}
                {!symbolMode && <span className="font-display text-[14px] font-medium text-white sm:text-[15px]">{p.left}</span>}
                {done && <Check size={16} className="ml-auto shrink-0 text-ok" />}
              </motion.button>
            )
          })}
        </div>
        <div className="grid content-start gap-3">
          {rights.map(({ text, i }) => {
            const done = matched.has(i), sel = right === i, bad = flash?.[1] === i
            return (
              <motion.button key={i} type="button" data-testid={`right-${text}`} onClick={() => pickR(i)} disabled={done}
                animate={bad ? { x: [0, 6, -6, 0] } : {}}
                className={`flex min-h-[56px] items-center rounded-2xl border px-4 py-3 text-left font-display text-[14px] font-medium transition sm:text-[15px] ${done ? 'border-ok/50 bg-ok/10 text-white' : bad ? 'border-warn/60 bg-warn/10 text-white' : sel ? 'border-[var(--world)] bg-[var(--world)]/15 text-white' : 'border-white/10 bg-white/[0.03] text-white hover:border-white/30'}`}>
                {text}{done && <Check size={16} className="ml-auto text-ok" />}
              </motion.button>
            )
          })}
        </div>
      </div>
      <p className="mt-5 text-center text-[13px] text-mist/60">Tap an item on the left, then its partner on the right.</p>
    </div>
  )
}

/* ---------------------------- Ohm's law ---------------------------- */
export function OhmLevel({ body, report }: LevelProps<'ohm'>) {
  const [ri, setRi] = useState(0)
  const r = body.rounds[ri]
  const [val, setVal] = useState(r.min)
  const [attempts, setAttempts] = useState(0)
  const [solved, setSolved] = useState(false)
  useEffect(() => { report.progress(ri, body.rounds.length) }, [ri]) // eslint-disable-line react-hooks/exhaustive-deps
  const V = r.solveFor === 'V' ? val : r.fixed
  const R = r.solveFor === 'R' ? val : r.fixed
  const I = current(V, R)
  const glow = Math.min(1, I / (r.targetI * 1.5))
  const lock = () => {
    if (Math.abs(I - r.targetI) < 1e-9) { setSolved(true); report.correct({ firstTry: attempts === 0, note: r.why }) }
    else {
      setAttempts(attempts + 1)
      const more = I < r.targetI
      const dir = r.solveFor === 'V' ? (more ? 'more voltage' : 'less voltage') : (more ? 'less resistance' : 'more resistance')
      report.wrong(`The current is ${fmt(I)} A but we need ${r.targetI} A. Try ${dir}.${attempts >= 1 ? ` Hint: ${r.solveFor === 'V' ? 'V = I × R' : 'R = V ÷ I'}.` : ''}`)
    }
  }
  const next = () => {
    if (ri + 1 >= body.rounds.length) { report.progress(body.rounds.length, body.rounds.length); report.complete(); return }
    setRi(ri + 1); setVal(body.rounds[ri + 1].min); setAttempts(0); setSolved(false)
  }
  return (
    <div className="mx-auto w-full max-w-4xl">
      <StageTitle kicker={`Circuit ${ri + 1} of ${body.rounds.length}`}>
        Set the {r.solveFor === 'V' ? 'voltage' : 'resistance'} so the current is exactly <span className="text-[var(--world)]">{r.targetI} A</span>
      </StageTitle>
      <div className="grid items-center gap-6 md:grid-cols-[1.1fr_1fr]">
        <svg viewBox="0 0 320 220" className="w-full rounded-[22px] border border-white/10 bg-[#060b0d]/90" role="img" aria-label={`Circuit with ${V} volts and ${R} ohms, current ${fmt(I)} amps`}>
          <defs><radialGradient id="bulbglow"><stop offset="0" stopColor="#ffd391" stopOpacity={glow} /><stop offset="1" stopColor="#ffb547" stopOpacity="0" /></radialGradient></defs>
          <path d="M40 60 H280 V170 H40 Z" fill="none" stroke="#2c4a47" strokeWidth="6" />
          <path d="M40 60 H280 V170 H40 Z" fill="none" stroke="var(--world)" strokeWidth="2" strokeDasharray="8 16" style={{ animation: `dash ${Math.max(0.6, 6 / Math.max(0.3, I))}s linear infinite`, opacity: 0.3 + glow * 0.7 }} />
          <g transform="translate(40 115)"><rect x="-16" y="-26" width="32" height="52" rx="6" fill="#1d1f26" stroke="#d8b36a" /><text y="5" textAnchor="middle" fill="#d8b36a" fontSize="13" fontWeight="700">{V}V</text></g>
          <g transform="translate(160 60)"><rect x="-34" y="-12" width="68" height="24" rx="12" fill="#e2cfa3" /><text y="5" textAnchor="middle" fill="#1a1204" fontSize="13" fontWeight="700">{R}Ω</text></g>
          <g transform="translate(280 115)"><circle r="46" fill="url(#bulbglow)" /><circle r="16" fill="#fff6dc" fillOpacity={0.2 + glow * 0.8} stroke="#d8b36a" strokeWidth="2" /></g>
          <g transform="translate(160 170)"><circle r="24" fill="#0b1416" stroke="var(--world)" strokeWidth="2" /><text y="-4" textAnchor="middle" fill="#8a94a8" fontSize="8" letterSpacing="1">AMMETER</text><text y="10" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="700">{fmt(I)}A</text></g>
        </svg>
        <div>
          <div className="rounded-2xl border border-white/10 bg-black/30 p-5">
            <div className="flex items-baseline justify-between">
              <span className="hud-label">{r.solveFor === 'V' ? 'Voltage' : 'Resistance'}</span>
              <span className="font-display text-4xl font-semibold tabular-nums text-white" data-testid="ohm-value">{val}<span className="ml-1 text-xl text-steel">{r.solveFor === 'V' ? 'V' : 'Ω'}</span></span>
            </div>
            <input type="range" min={r.min} max={r.max} step={1} value={val} disabled={solved} data-testid="ohm-slider"
              onChange={(e) => setVal(Number(e.target.value))} aria-label={r.solveFor === 'V' ? 'Voltage' : 'Resistance'}
              className="mt-4 w-full accent-[var(--world)]" />
            <div className="mt-1 flex justify-between font-mono text-[10px] text-steel"><span>{r.min}</span><span>{r.max}</span></div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setVal(Math.max(r.min, val - 1))} disabled={solved} className="rounded-xl border border-white/10 py-2.5 font-display text-lg text-white hover:border-white/30" aria-label="Decrease">−</button>
              <button type="button" onClick={() => setVal(Math.min(r.max, val + 1))} disabled={solved} className="rounded-xl border border-white/10 py-2.5 font-display text-lg text-white hover:border-white/30" aria-label="Increase">+</button>
            </div>
          </div>
          <div className="mt-3 rounded-2xl border border-[var(--world)]/30 bg-[var(--world)]/5 p-4 text-center font-mono text-sm text-mist">
            I = V ÷ R = {V} ÷ {R} = <span className="font-bold text-white">{fmt(I)} A</span>
          </div>
          {solved ? <ContinueButton onClick={next} label={ri + 1 >= body.rounds.length ? 'Finish level' : 'Next circuit'} /> : (
            <button type="button" data-testid="ohm-lock" onClick={lock} className="sweep mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(180deg,#fff,var(--world))] font-display text-[12px] font-semibold uppercase tracking-[0.2em] text-[#050a12]">
              <Lock size={15} /> Lock in
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
const fmt = (n: number) => (Number.isFinite(n) ? (Math.round(n * 100) / 100).toString() : '∞')

/* ---------------------------- Rotating power tiles ---------------------------- */
export function TilesLevel({ body, report }: LevelProps<'tiles'>) {
  const [pi, setPi] = useState(0)
  const p = body.puzzles[pi]
  const [turns, setTurns] = useState<number[]>(() => initialRotations(p)) // cumulative quarter turns
  const [solved, setSolved] = useState(false)
  const rots = turns.map((t) => ((t % 4) + 4) % 4)
  const on = powered(p, rots)
  useEffect(() => { report.progress(pi, body.puzzles.length) }, [pi]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!solved && isLit(p, rots)) { setSolved(true); setTimeout(() => report.correct({ firstTry: true, note: 'Current flows from + through the path to the bulb!' }), 350) }
  }, [turns]) // eslint-disable-line react-hooks/exhaustive-deps
  const rotate = (i: number) => { if (solved || isFixed(p.tiles[i].t)) return; setTurns(turns.map((t, j) => (j === i ? t + 1 : t))) }
  const next = () => {
    if (pi + 1 >= body.puzzles.length) { report.progress(body.puzzles.length, body.puzzles.length); report.complete(); return }
    const np = body.puzzles[pi + 1]
    setPi(pi + 1); setTurns(initialRotations(np)); setSolved(false)
  }
  return (
    <div className="mx-auto w-full max-w-3xl text-center">
      <StageTitle kicker={`Grid ${pi + 1} of ${body.puzzles.length}`}>Rotate the tiles to power the bulb</StageTitle>
      <div className="mx-auto grid w-full gap-1.5 rounded-[22px] border border-[var(--world)]/25 bg-[#060b0d]/90 p-2.5 shadow-[0_30px_70px_-30px_rgba(0,0,0,0.9)] sm:gap-2 sm:p-3"
        style={{ gridTemplateColumns: `repeat(${p.cols}, minmax(0,1fr))`, maxWidth: p.cols * 104 }}>
        {p.tiles.map((tile, i) => {
          const lit = on.has(i)
          const fixed = isFixed(tile.t)
          return (
            <button key={i} type="button" data-testid={`tile-${i}`} data-rot={rots[i]} onClick={() => rotate(i)} disabled={fixed || solved}
              aria-label={fixed ? tile.t : `Rotate tile ${i + 1}`}
              className={`relative aspect-square rounded-xl border transition-colors ${tile.t === 'empty' ? 'border-transparent bg-white/[0.015]' : lit ? 'border-[var(--world)]/50 bg-[var(--world)]/[0.08]' : 'border-white/[0.07] bg-white/[0.03] hover:border-white/25'}`}>
              <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full transition-transform duration-300 ease-out" style={{ transform: `rotate(${turns[i] * 90}deg)` }} aria-hidden>
                {openings(tile.t, 0).map((d) => {
                  const [x, y] = [[50, 0], [100, 50], [50, 100], [0, 50]][d]
                  return <line key={d} x1="50" y1="50" x2={x} y2={y} stroke={lit ? 'var(--world)' : '#3a4a58'} strokeWidth="14" strokeLinecap="butt" style={lit ? { filter: 'drop-shadow(0 0 6px var(--world))' } : undefined} />
                })}
                {(tile.t === 'straight' || tile.t === 'corner' || tile.t === 'tee' || tile.t === 'cross') && <circle cx="50" cy="50" r="9" fill={lit ? '#fff' : '#3a4a58'} />}
              </svg>
              {tile.t === 'source' && <div className="absolute inset-[22%] grid place-items-center rounded-lg bg-[#d8b36a] font-display text-lg font-bold text-[#1a1204] shadow-[0_0_20px_#d8b36a]"><Zap size={20} /></div>}
              {tile.t === 'sink' && (
                <div className={`absolute inset-[20%] grid place-items-center rounded-full border-2 transition-all duration-500 ${lit ? 'border-[#fff6dc] bg-[#ffe7a8] shadow-[0_0_40px_10px_rgba(255,214,120,0.7)]' : 'border-[#5a6474] bg-[#1a2028]'}`}>
                  <span className={`text-[10px] font-bold uppercase ${lit ? 'text-[#5a3a00]' : 'text-[#5a6474]'}`}>Bulb</span>
                </div>
              )}
            </button>
          )
        })}
      </div>
      <p className="mt-4 text-[13px] text-mist/60">Glowing tiles are carrying current from the battery <Zap size={12} className="inline text-gold" />.</p>
      {solved && <ContinueButton onClick={next} label={pi + 1 >= body.puzzles.length ? 'Finish level' : 'Next grid'} />}
    </div>
  )
}

/* ---------------------------- Wire the circuit ---------------------------- */
const TERM_DX = 10
function termPos(c: WireComponent, idx: 0 | 1) { return { x: c.x + (idx === 0 ? -TERM_DX : TERM_DX), y: c.y } }

export function WireLevel({ body, report }: LevelProps<'wire'>) {
  const [ri, setRi] = useState(0)
  const round = body.rounds[ri]
  const [wires, setWires] = useState<Wire[]>([])
  const [sel, setSel] = useState<string | null>(null)
  const [closed, setClosed] = useState(false)
  const [verified, setVerified] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const [solved, setSolved] = useState(false)
  const hasSwitch = round.components.some((c) => c.kind === 'switch')
  const lit = verified && (!hasSwitch || closed)
  useEffect(() => { report.progress(ri, body.rounds.length) }, [ri]) // eslint-disable-line react-hooks/exhaustive-deps

  const pos = useMemo(() => {
    const m = new Map<string, { x: number; y: number }>()
    round.components.forEach((c) => { const [a, b] = terminalsOf(c); m.set(a, termPos(c, 0)); m.set(b, termPos(c, 1)) })
    return m
  }, [round])

  const tapTerm = (t: string) => {
    if (solved) return
    if (!sel) { setSel(t); return }
    if (sel === t) { setSel(null); return }
    const exists = wires.some(([a, b]) => (a === sel && b === t) || (a === t && b === sel))
    if (!exists) setWires([...wires, [sel, t]])
    setSel(null); setVerified(false)
  }
  const test = () => {
    const r = checkSeriesLoop(round.components, wires)
    if (!r.ok) { setAttempts(attempts + 1); setVerified(false); report.wrong(r.reason); return }
    setVerified(true)
    if (!hasSwitch) finish()
    else if (!closed) report.wrong('The loop is complete! Now tap the switch to close it and let current flow.')
    else finish()
  }
  const finish = () => { setSolved(true); report.correct({ firstTry: attempts === 0, note: 'A complete loop lets current flow, and the LED lights up!' }) }
  const toggleSwitch = () => {
    if (solved) return
    const c = !closed
    setClosed(c)
    if (c && verified) finish()
  }
  const next = () => {
    if (ri + 1 >= body.rounds.length) { report.progress(body.rounds.length, body.rounds.length); report.complete(); return }
    setRi(ri + 1); setWires([]); setSel(null); setClosed(false); setVerified(false); setAttempts(0); setSolved(false)
  }

  return (
    <div className="mx-auto w-full max-w-3xl">
      <StageTitle kicker={`Circuit ${ri + 1} of ${body.rounds.length}`}>{round.prompt}</StageTitle>
      <div className="relative mx-auto aspect-[4/3] w-full max-w-[640px] overflow-hidden rounded-[22px] border border-[var(--world)]/25 bg-[#060b0d]/95 shadow-[0_30px_70px_-30px_rgba(0,0,0,0.9)]">
        <svg viewBox="0 0 100 75" className="absolute inset-0 h-full w-full" role="img" aria-label="Breadboard">
          <defs><pattern id="bb" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".35" fill="#45e3ff" opacity=".18" /></pattern></defs>
          <rect width="100" height="75" fill="url(#bb)" />
          {wires.map(([a, b], i) => {
            const A = pos.get(a)!, B = pos.get(b)!
            const pa = { x: A.x, y: A.y * 0.75 }, pb = { x: B.x, y: B.y * 0.75 }
            const mx = (pa.x + pb.x) / 2, my = (pa.y + pb.y) / 2 - 6
            const d = `M${pa.x} ${pa.y} Q${mx} ${my} ${pb.x} ${pb.y}`
            return (
              <g key={i} className="cursor-pointer" onClick={() => { if (!solved) { setWires(wires.filter((_, j) => j !== i)); setVerified(false) } }} data-testid={`wire-${i}`}>
                <path d={d} stroke="transparent" strokeWidth="5" fill="none" />
                <path d={d} stroke={lit ? '#ffb547' : '#ff5d73'} strokeWidth="1.1" fill="none" strokeLinecap="round" />
                {lit && <path d={d} stroke="#fff3d6" strokeWidth=".6" fill="none" strokeDasharray="2 4" style={{ animation: 'dash 2s linear infinite' }} />}
              </g>
            )
          })}
        </svg>
        {round.components.map((c) => (
          <div key={c.id} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${c.x}%`, top: `${c.y}%` }}>
            <ComponentBody c={c} lit={lit} closed={closed} onSwitch={toggleSwitch} />
          </div>
        ))}
        {round.components.flatMap((c) => terminalsOf(c).map((t, idx) => {
          const p = termPos(c, idx as 0 | 1)
          const label = c.kind === 'battery' || c.kind === 'led' ? (idx === 0 ? '+' : '−') : ''
          const used = wires.some(([a, b]) => a === t || b === t)
          return (
            <button key={t} type="button" data-testid={`term-${t}`} onClick={() => tapTerm(t)} aria-label={`${c.kind} terminal ${label || idx + 1}`}
              className={`absolute z-10 grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 font-mono text-[12px] font-bold transition sm:h-9 sm:w-9 ${sel === t ? 'scale-125 border-white bg-[var(--world)] text-[#050a12] shadow-[0_0_20px_var(--world)]' : used ? 'border-[#ff5d73] bg-[#2a0f16] text-white' : 'border-[var(--world)]/70 bg-[#0b1416] text-[var(--world)] hover:scale-110'}`}
              style={{ left: `${p.x}%`, top: `${p.y}%` }}>
              {label}
            </button>
          )
        }))}
      </div>
      <p className="mt-3 text-center text-[13px] text-mist/60">{sel ? 'Now tap another terminal to connect a wire.' : 'Tap a terminal to start a wire. Tap a wire to remove it.'}</p>
      <div className="mt-4 flex flex-wrap justify-center gap-3">
        {solved ? <ContinueButton onClick={next} label={ri + 1 >= body.rounds.length ? 'Finish level' : 'Next circuit'} /> : (
          <>
            <button type="button" onClick={() => { setWires([]); setSel(null); setVerified(false) }} className="flex h-12 items-center gap-2 rounded-2xl border border-white/15 px-5 font-display text-[12px] font-semibold uppercase tracking-[0.18em] text-mist hover:text-white"><RotateCcw size={14} /> Clear</button>
            <button type="button" data-testid="test-circuit" onClick={test} disabled={!wires.length} className="sweep flex h-12 items-center gap-2 rounded-2xl bg-[linear-gradient(180deg,#fff,var(--world))] px-7 font-display text-[12px] font-semibold uppercase tracking-[0.2em] text-[#050a12] disabled:opacity-35">
              <Zap size={15} /> Test circuit
            </button>
          </>
        )}
      </div>
    </div>
  )
}

function ComponentBody({ c, lit, closed, onSwitch }: { c: WireComponent; lit: boolean; closed: boolean; onSwitch: () => void }) {
  const base = 'flex flex-col items-center gap-1'
  const cap = <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-steel">{c.kind}</span>
  if (c.kind === 'battery') return <div className={base}><div className="flex h-10 w-16 items-center justify-between rounded-lg bg-[linear-gradient(90deg,#d8b36a_0_45%,#1d1f26_45%)] px-2 font-bold sm:h-12 sm:w-20"><span className="text-[#1a1204]">+</span><span className="text-white">−</span></div>{cap}</div>
  if (c.kind === 'resistor') return <div className={base}><div className="flex h-6 w-16 items-center justify-center gap-1 rounded-full bg-[#e2cfa3] sm:w-20">{['#8b3a2b', '#1d1d1d', '#e05a1c', '#c9a15a'].map((x) => <span key={x} className="h-6 w-1.5" style={{ background: x }} />)}</div>{cap}</div>
  if (c.kind === 'led') return (
    <div className={base}>
      <div className={`h-12 w-10 rounded-t-full transition-all duration-500 sm:h-14 sm:w-12 ${lit ? 'bg-[#ff4060] shadow-[0_0_50px_14px_rgba(255,64,96,0.65)]' : 'bg-[#5a1623]'}`} data-testid="led" data-lit={lit} />
      {cap}
    </div>
  )
  return (
    <button type="button" data-testid="switch" aria-pressed={closed} onClick={onSwitch} className={`${base} rounded-xl p-1 hover:bg-white/5`} aria-label={closed ? 'Open switch' : 'Close switch'}>
      <svg viewBox="0 0 60 30" className="h-8 w-16 sm:w-20"><circle cx="10" cy="22" r="3" fill="#c9ced8" /><circle cx="50" cy="22" r="3" fill="#c9ced8" /><line x1="10" y1="22" x2={closed ? 50 : 44} y2={closed ? 22 : 4} stroke={closed ? '#3df5c0' : '#ff5d73'} strokeWidth="4" strokeLinecap="round" style={{ transition: 'all .3s' }} /></svg>
      <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-steel">switch · {closed ? 'on' : 'off'}</span>
    </button>
  )
}
