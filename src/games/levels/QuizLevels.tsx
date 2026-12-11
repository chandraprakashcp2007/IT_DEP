import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Delete, CornerDownLeft, ScanLine, CheckCircle2 } from 'lucide-react'
import type { LevelProps } from '../engine/types'
import { Choice, CodeLine, ContinueButton, StageTitle, type ChoiceState } from './common'
import { Art, TokenView } from './art'

/* ---------------------------- Multiple choice ---------------------------- */
export function McqLevel({ body, report }: LevelProps<'mcq'>) {
  const [qi, setQi] = useState(0)
  const [wrong, setWrong] = useState<number[]>([])
  const [solved, setSolved] = useState(false)
  const q = body.questions[qi]
  useEffect(() => { report.progress(qi, body.questions.length) }, [qi]) // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (i: number) => {
    if (solved) return
    if (i === q.answer) {
      setSolved(true)
      report.correct({ firstTry: wrong.length === 0, note: q.why })
    } else {
      const w = [...wrong, i]
      setWrong(w)
      report.wrong(w.length >= 2 ? `Hint: ${q.why}` : 'Not quite. Take another look. You’ve got this!')
    }
  }
  const next = () => {
    if (qi + 1 >= body.questions.length) { report.progress(body.questions.length, body.questions.length); report.complete(); return }
    setQi(qi + 1); setWrong([]); setSolved(false)
  }
  const state = (i: number): ChoiceState => (solved ? (i === q.answer ? 'correct' : 'dim') : wrong.includes(i) ? 'wrong' : 'idle')
  const hasTokenOptions = !!q.optionTokens

  return (
    <AnimatePresence mode="wait">
      <motion.div key={qi} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.45 }} className="mx-auto w-full max-w-3xl">
        <StageTitle kicker={`Question ${qi + 1} of ${body.questions.length}`}>{q.prompt}</StageTitle>
        {q.code && (
          <div className="mx-auto mb-6 max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-[#070a14]/90 shadow-2xl">
            <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-2.5">
              {['#ff5d73', '#f1c776', '#3df5c0'].map((c) => <span key={c} className="h-2.5 w-2.5 rounded-full" style={{ background: c }} />)}
              <span className="ml-3 font-mono text-[10px] uppercase tracking-[0.2em] text-steel">main.py</span>
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-[14px] leading-7 text-mist sm:text-[15px]">
              {q.code.split('\n').map((l, i) => <div key={i} className="flex"><span className="mr-4 w-5 select-none text-right text-steel/50">{i + 1}</span><code><CodeLine text={l} /></code></div>)}
            </pre>
          </div>
        )}
        {q.art && (
          <div className="mx-auto mb-6 grid h-44 w-44 place-items-center rounded-[28px] border border-white/10 bg-[radial-gradient(circle_at_50%_40%,rgba(255,181,71,0.15),rgba(6,10,20,0.9)_70%)] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)] sm:h-52 sm:w-52">
            <Art k={q.art} className="h-32 w-32 sm:h-36 sm:w-36" />
          </div>
        )}
        {q.tokens && (
          <div className="mx-auto mb-7 flex max-w-2xl flex-wrap items-center justify-center gap-2 rounded-3xl border border-white/10 bg-black/30 p-4 sm:gap-4 sm:p-6">
            {q.tokens.map((t, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 * i }}><TokenView t={t} size={52} /></motion.div>
            ))}
            <div className="grid h-[52px] w-[52px] place-items-center rounded-xl border-2 border-dashed border-[var(--world)] font-display text-2xl text-[var(--world)] anim-pulse">?</div>
          </div>
        )}
        <div className={`grid gap-3 ${hasTokenOptions ? 'grid-cols-2 sm:grid-cols-4' : 'sm:grid-cols-2'}`}>
          {q.options.map((o, i) => (
            <Choice key={i} index={hasTokenOptions ? undefined : i} state={state(i)} onClick={() => pick(i)} testId={`opt-${i}`}>
              {hasTokenOptions ? (
                <span className="flex flex-col items-center gap-2 py-1"><TokenView t={q.optionTokens![i]} size={48} /><span className="text-[13px] text-mist/80">{o}</span></span>
              ) : o}
            </Choice>
          ))}
        </div>
        {solved && <ContinueButton onClick={next} label={qi + 1 >= body.questions.length ? 'Finish level' : 'Next question'} />}
      </motion.div>
    </AnimatePresence>
  )
}

/* ---------------------------- Holo keypad ---------------------------- */
export function NumpadLevel({ body, report }: LevelProps<'numpad'>) {
  const [qi, setQi] = useState(0)
  const [val, setVal] = useState('')
  const [misses, setMisses] = useState(0)
  const [solved, setSolved] = useState(false)
  const [shake, setShake] = useState(0)
  const q = body.questions[qi]
  useEffect(() => { report.progress(qi, body.questions.length) }, [qi]) // eslint-disable-line react-hooks/exhaustive-deps

  const press = (k: string) => {
    if (solved) return
    if (k === 'del') setVal((v) => v.slice(0, -1))
    else if (k === 'ok') submit()
    else setVal((v) => (v.length < 5 ? v + k : v))
  }
  const submit = () => {
    if (!val || solved) return
    if (Number(val) === q.answer) { setSolved(true); report.correct({ firstTry: misses === 0, note: q.why }) }
    else { setMisses(misses + 1); setShake((s) => s + 1); report.wrong(misses >= 1 ? `Hint: ${q.why}` : 'Close! Check your working and try again.'); setVal('') }
  }
  const next = () => {
    if (qi + 1 >= body.questions.length) { report.progress(body.questions.length, body.questions.length); report.complete(); return }
    setQi(qi + 1); setVal(''); setMisses(0); setSolved(false)
  }
  const pressRef = useRef(press)
  pressRef.current = press
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return
      if (/^\d$/.test(e.key)) pressRef.current(e.key)
      else if (e.key === 'Backspace') pressRef.current('del')
      else if (e.key === 'Enter') { e.preventDefault(); pressRef.current('ok') }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="mx-auto w-full max-w-md">
      <StageTitle kicker={`Puzzle ${qi + 1} of ${body.questions.length}`}>{q.prompt}</StageTitle>
      <motion.div key={shake} animate={shake ? { x: [0, -10, 10, -6, 6, 0] } : {}} transition={{ duration: 0.4 }}
        className={`mx-auto mb-5 flex h-20 items-center justify-center rounded-2xl border font-display text-5xl font-semibold tabular-nums tracking-wider transition-colors ${solved ? 'border-ok/60 bg-ok/10 text-ok' : 'border-[var(--world)]/40 bg-black/40 text-white'}`}
        aria-live="polite" data-testid="numpad-display">
        {val || <span className="text-white/20">_</span>}
        {solved && <CheckCircle2 className="ml-3" size={28} />}
      </motion.div>
      {!solved ? (
        <div className="grid grid-cols-3 gap-2.5">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'].map((k) => (
            <button key={k} type="button" data-testid={`key-${k}`} onClick={() => press(k)} aria-label={k === 'del' ? 'Delete' : k === 'ok' ? 'Enter' : k}
              className={`grid h-16 place-items-center rounded-2xl border font-display text-2xl font-medium transition active:scale-95 ${k === 'ok' ? 'border-transparent bg-[linear-gradient(180deg,#fff,var(--world))] text-[#050a12]' : 'border-white/10 bg-white/[0.04] text-white hover:border-[var(--world)] hover:bg-white/[0.08]'}`}>
              {k === 'del' ? <Delete size={22} /> : k === 'ok' ? <CornerDownLeft size={22} /> : k}
            </button>
          ))}
        </div>
      ) : (
        <ContinueButton onClick={next} label={qi + 1 >= body.questions.length ? 'Finish level' : 'Next puzzle'} />
      )}
    </div>
  )
}

/* ---------------------------- Select all that apply ---------------------------- */
export function PickLevel({ body, report }: LevelProps<'pick'>) {
  const [ri, setRi] = useState(0)
  const [sel, setSel] = useState<Set<number>>(new Set())
  const [flagged, setFlagged] = useState<Set<number>>(new Set())
  const [attempts, setAttempts] = useState(0)
  const [solved, setSolved] = useState(false)
  const round = body.rounds[ri]
  const order = useMemo(() => round.items.map((_, i) => i), [round])
  useEffect(() => { report.progress(ri, body.rounds.length) }, [ri]) // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = (i: number) => {
    if (solved) return
    const n = new Set(sel)
    n.has(i) ? n.delete(i) : n.add(i)
    setSel(n)
    setFlagged(new Set())
  }
  const scan = () => {
    const wrongSel = [...sel].filter((i) => !round.items[i].correct)
    const missing = round.items.filter((it, i) => it.correct && !sel.has(i)).length
    if (!wrongSel.length && !missing) { setSolved(true); report.correct({ firstTry: attempts === 0, note: 'All items identified correctly!' }); return }
    setAttempts(attempts + 1)
    setFlagged(new Set(wrongSel))
    const parts = []
    if (wrongSel.length) parts.push(`“${round.items[wrongSel[0]].label}”: ${round.items[wrongSel[0]].why}`)
    if (missing) parts.push(`${missing} more ${missing === 1 ? 'item is' : 'items are'} still hiding.`)
    report.wrong(parts.join(' '))
  }
  const next = () => {
    if (ri + 1 >= body.rounds.length) { report.progress(body.rounds.length, body.rounds.length); report.complete(); return }
    setRi(ri + 1); setSel(new Set()); setFlagged(new Set()); setAttempts(0); setSolved(false)
  }
  return (
    <div className="mx-auto w-full max-w-4xl">
      <StageTitle kicker={`Scan ${ri + 1} of ${body.rounds.length}`}>{round.prompt}</StageTitle>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {order.map((i) => {
          const it = round.items[i]
          const on = sel.has(i)
          const bad = flagged.has(i)
          const good = solved && it.correct
          return (
            <motion.button key={`${ri}-${i}`} type="button" data-testid={`pick-${i}`} aria-pressed={on} onClick={() => toggle(i)}
              initial={{ opacity: 0, y: 12 }} animate={bad ? { opacity: 1, y: 0, x: [0, -6, 6, 0] } : { opacity: 1, y: 0 }} transition={{ delay: bad ? 0 : i * 0.05 }}
              className={`relative flex min-h-[84px] items-center gap-3 rounded-2xl border p-4 text-left transition ${good ? 'border-ok/60 bg-ok/10' : bad ? 'border-warn/60 bg-warn/10' : on ? 'border-[var(--world)] bg-[var(--world)]/10 shadow-[0_0_30px_-12px_var(--world)]' : 'border-white/10 bg-white/[0.03] hover:border-white/25'}`}>
              <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-md border transition ${on ? 'border-[var(--world)] bg-[var(--world)] text-[#050a12]' : 'border-white/25'}`}>{on && '✓'}</span>
              <span className="font-display text-[15px] font-medium leading-snug text-white">{it.label}</span>
            </motion.button>
          )
        })}
      </div>
      <div className="mt-6 flex justify-center">
        {solved ? (
          <ContinueButton onClick={next} label={ri + 1 >= body.rounds.length ? 'Finish level' : 'Next scan'} />
        ) : (
          <button type="button" data-testid="scan" onClick={scan} disabled={!sel.size}
            className="sweep flex h-12 items-center gap-2 rounded-2xl bg-[linear-gradient(180deg,#ffffff,var(--world))] px-7 font-display text-[12px] font-semibold uppercase tracking-[0.2em] text-[#050a12] shadow-[0_10px_40px_-12px_var(--world)] disabled:opacity-40">
            <ScanLine size={16} /> Scan selection ({sel.size})
          </button>
        )}
      </div>
    </div>
  )
}
