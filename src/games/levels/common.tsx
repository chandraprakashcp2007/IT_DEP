import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { Check, X } from 'lucide-react'

export type ChoiceState = 'idle' | 'correct' | 'wrong' | 'dim'

export function Choice({ state, onClick, children, index, disabled, testId }: { state: ChoiceState; onClick: () => void; children: ReactNode; index?: number; disabled?: boolean; testId?: string }) {
  const styles: Record<ChoiceState, string> = {
    idle: 'border-white/12 bg-white/[0.035] hover:border-[var(--world)] hover:bg-white/[0.07] hover:shadow-[0_0_30px_-12px_var(--world)]',
    correct: 'border-ok/70 bg-ok/15 shadow-[0_0_40px_-10px_var(--color-ok)]',
    wrong: 'border-warn/60 bg-warn/10',
    dim: 'border-white/[0.06] bg-white/[0.015] opacity-45',
  }
  return (
    <motion.button
      type="button"
      data-testid={testId}
      onClick={onClick}
      disabled={disabled || state === 'wrong' || state === 'dim'}
      animate={state === 'wrong' ? { x: [0, -8, 8, -5, 5, 0] } : state === 'correct' ? { scale: [1, 1.03, 1] } : {}}
      transition={{ duration: 0.45 }}
      className={`group relative flex min-h-[64px] w-full items-center gap-4 rounded-2xl border px-4 py-3.5 text-left transition-colors duration-300 disabled:cursor-default ${styles[state]}`}
    >
      {index !== undefined && (
        <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border font-mono text-xs ${state === 'correct' ? 'border-ok/60 text-ok' : state === 'wrong' ? 'border-warn/60 text-warn' : 'border-white/15 text-steel group-hover:border-[var(--world)] group-hover:text-white'}`}>
          {state === 'correct' ? <Check size={15} /> : state === 'wrong' ? <X size={15} /> : String.fromCharCode(65 + index)}
        </span>
      )}
      <span className="min-w-0 flex-1 font-display text-[15px] font-medium leading-snug text-white sm:text-base">{children}</span>
    </motion.button>
  )
}

export function StageTitle({ kicker, children }: { kicker?: string; children: ReactNode }) {
  return (
    <div className="mb-5 text-center sm:mb-7">
      {kicker && <div className="hud-label mb-2 !text-[var(--world)]">{kicker}</div>}
      <h2 className="mx-auto max-w-3xl font-display text-[clamp(19px,2.4vw,28px)] font-semibold leading-snug text-white">{children}</h2>
    </div>
  )
}

export function ContinueButton({ onClick, label = 'Continue' }: { onClick: () => void; label?: string }) {
  return (
    <motion.button
      type="button"
      data-testid="continue"
      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      onClick={onClick}
      className="sweep mx-auto mt-6 flex h-12 items-center gap-2 rounded-2xl bg-[linear-gradient(180deg,#ffffff,var(--world))] px-7 font-display text-[12px] font-semibold uppercase tracking-[0.2em] text-[#050a12] shadow-[0_10px_40px_-12px_var(--world)]"
    >
      {label} →
    </motion.button>
  )
}

/** Simple Python-ish syntax colouring for short snippets. */
export function CodeLine({ text }: { text: string }) {
  const parts = text.split(/("[^"]*"|\b(?:if|else|for|in|print|range|input|def|return|True|False)\b|\b\d+\b|#.*$)/g)
  return (
    <>
      {parts.map((p, i) => {
        if (!p) return null
        if (p.startsWith('"')) return <span key={i} className="text-[#f1c776]">{p}</span>
        if (/^\d+$/.test(p)) return <span key={i} className="text-[#ff9fb0]">{p}</span>
        if (/^(if|else|for|in|def|return)$/.test(p)) return <span key={i} className="text-[#c4a8ff]">{p}</span>
        if (/^(print|range|input)$/.test(p)) return <span key={i} className="text-[#6fe8ff]">{p}</span>
        if (/^(True|False)$/.test(p)) return <span key={i} className="text-[#ff9fb0]">{p}</span>
        return <span key={i}>{p}</span>
      })}
    </>
  )
}
