import { motion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Eye, Hand, RotateCcw } from 'lucide-react'
import type { LevelProps } from '../engine/types'
import { sound } from '../../lib/audio'
import { StageTitle } from './common'

function makeSeq(len: number, cells: number): number[] {
  const s: number[] = []
  while (s.length < len) {
    const n = Math.floor(Math.random() * cells)
    if (n !== s[s.length - 1]) s.push(n)
  }
  return s
}

export function MemoryLevel({ body, report }: LevelProps<'memory'>) {
  const cells = body.grid * body.grid
  const [ri, setRi] = useState(0)
  const [seq, setSeq] = useState<number[]>(() => makeSeq(body.rounds[0], cells))
  const [phase, setPhase] = useState<'ready' | 'watch' | 'input' | 'ok'>('ready')
  const [lit, setLit] = useState<number | null>(null)
  const [input, setInput] = useState<number[]>([])
  const [miss, setMiss] = useState(0)
  const [bad, setBad] = useState<number | null>(null)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  useEffect(() => { report.progress(ri, body.rounds.length) }, [ri]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const play = useCallback((s: number[]) => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setPhase('watch'); setInput([]); setLit(null)
    const on = 620, off = 260
    s.forEach((c, i) => {
      timers.current.push(setTimeout(() => { setLit(c); sound.play('hover') }, 500 + i * (on + off)))
      timers.current.push(setTimeout(() => setLit(null), 500 + i * (on + off) + on))
    })
    timers.current.push(setTimeout(() => setPhase('input'), 500 + s.length * (on + off)))
  }, [])

  useEffect(() => { const t = setTimeout(() => play(seq), 600); return () => clearTimeout(t) }, [seq, play])

  const tap = (c: number) => {
    if (phase !== 'input') return
    const nextIn = [...input, c]
    const idx = nextIn.length - 1
    if (seq[idx] !== c) {
      setBad(c); setTimeout(() => setBad(null), 500)
      setMiss(miss + 1)
      report.wrong('Oops, the pattern was different. Watch closely, it will replay!')
      timers.current.push(setTimeout(() => play(seq), 1200))
      setPhase('watch')
      return
    }
    setLit(c); setTimeout(() => setLit((l) => (l === c ? null : l)), 220)
    setInput(nextIn)
    if (nextIn.length === seq.length) {
      setPhase('ok')
      report.correct({ firstTry: miss === 0, note: `Sequence of ${seq.length} memorised!` })
      timers.current.push(setTimeout(() => {
        if (ri + 1 >= body.rounds.length) { report.progress(body.rounds.length, body.rounds.length); report.complete(); return }
        setRi(ri + 1); setMiss(0); setSeq(makeSeq(body.rounds[ri + 1], cells))
      }, 1300))
    }
  }

  return (
    <div className="mx-auto w-full max-w-md text-center">
      <StageTitle kicker={`Round ${ri + 1} of ${body.rounds.length} · ${seq.length} lights`}>
        {phase === 'watch' || phase === 'ready' ? 'Watch the pattern…' : phase === 'input' ? 'Your turn: repeat it!' : 'Perfect recall!'}
      </StageTitle>
      <div className="mb-4 flex items-center justify-center gap-2 font-mono text-[11px] uppercase tracking-[0.25em]" aria-live="polite" data-testid="memory-phase" data-phase={phase}>
        {phase === 'input' ? <><Hand size={14} className="text-[var(--world)]" /> <span className="text-white">{input.length}/{seq.length}</span></> : <><Eye size={14} className="text-[var(--world)]" /> <span className="text-steel">Memorise</span></>}
      </div>
      <div className="mx-auto grid aspect-square w-full max-w-[380px] gap-3 rounded-[26px] border border-[var(--world)]/25 bg-[#0b0a1c]/80 p-3" style={{ gridTemplateColumns: `repeat(${body.grid}, 1fr)` }}>
        {Array.from({ length: cells }, (_, i) => {
          const on = lit === i
          return (
            <motion.button key={i} type="button" data-testid={`cell-${i}`} data-lit={on ? 'true' : 'false'} onClick={() => tap(i)} disabled={phase !== 'input'}
              aria-label={`Cell ${i + 1}`}
              animate={bad === i ? { x: [0, -5, 5, 0] } : { scale: on ? 1.04 : 1 }}
              className={`rounded-2xl border transition-all duration-150 ${bad === i ? 'border-warn bg-warn/30' : on ? 'border-white bg-[var(--world)] shadow-[0_0_40px_var(--world)]' : 'border-white/10 bg-white/[0.04] enabled:hover:border-[var(--world)]/60'}`} />
          )
        })}
      </div>
      <button type="button" onClick={() => play(seq)} disabled={phase === 'watch'} className="mx-auto mt-5 flex items-center gap-2 rounded-xl px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-steel transition hover:text-white disabled:opacity-30">
        <RotateCcw size={13} /> Replay pattern
      </button>
    </div>
  )
}
