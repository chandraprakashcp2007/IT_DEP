import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { GripVertical, ShieldAlert, ShieldCheck, CircleDot } from 'lucide-react'
import type { LevelProps } from '../engine/types'
import { shuffle } from '../logic/scoring'
import { StageTitle } from './common'

const TONE = {
  good: { c: '#3df5c0', icon: ShieldCheck },
  bad: { c: '#ff5d73', icon: ShieldAlert },
  neutral: { c: '#9aa6c0', icon: CircleDot },
}

export function SortLevel({ body, report }: LevelProps<'sort'>) {
  const items = useMemo(() => shuffle(body.items), [body])
  const [placed, setPlaced] = useState<Record<string, string>>({})
  const [missed, setMissed] = useState<Set<string>>(new Set())
  const [selected, setSelected] = useState<string | null>(null)
  const [hoverBin, setHoverBin] = useState<string | null>(null)
  const [shakeId, setShakeId] = useState<{ id: string; n: number } | null>(null)
  const binRefs = useRef<Record<string, HTMLElement | null>>({})
  const remaining = items.filter((it) => !placed[it.id])
  const done = items.length - remaining.length
  useEffect(() => { report.progress(done, items.length) }, [done]) // eslint-disable-line react-hooks/exhaustive-deps

  const place = (id: string, bin: string) => {
    const it = items.find((x) => x.id === id)
    if (!it || placed[id]) return
    setSelected(null)
    if (it.bin === bin) {
      const next = { ...placed, [id]: bin }
      setPlaced(next)
      report.correct({ firstTry: !missed.has(id), note: it.why })
      if (Object.keys(next).length === items.length) setTimeout(() => report.complete(), 900)
    } else {
      setMissed(new Set(missed).add(id))
      setShakeId({ id, n: Date.now() })
      const target = body.bins.find((b) => b.id === it.bin)!
      report.wrong(missed.has(id) ? `This one belongs in ${target.label.toUpperCase()}. ${it.why}` : `Hmm, not ${body.bins.find((b) => b.id === bin)?.label.toUpperCase()}. Think about it once more!`)
    }
  }

  const binAt = (x: number, y: number) => {
    for (const [id, el] of Object.entries(binRefs.current)) {
      if (!el) continue
      const r = el.getBoundingClientRect()
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return id
    }
    return null
  }

  return (
    <div className="mx-auto w-full max-w-5xl">
      <StageTitle kicker={`${done} of ${items.length} sorted`}>Drag each card into the right zone</StageTitle>

      {/* pool */}
      <div className="mb-6 flex min-h-[64px] flex-wrap justify-center gap-2.5" role="list" aria-label="Items to sort">
        <AnimatePresence>
          {remaining.map((it) => (
            <motion.div
              key={it.id}
              role="listitem"
              layout
              drag
              dragSnapToOrigin
              dragElastic={0.9}
              whileDrag={{ scale: 1.08, zIndex: 50, boxShadow: '0 20px 50px -10px rgba(0,0,0,0.8)' }}
              onDrag={(_, info) => setHoverBin(binAt(info.point.x - window.scrollX, info.point.y - window.scrollY))}
              onDragEnd={(_, info) => {
                const b = binAt(info.point.x - window.scrollX, info.point.y - window.scrollY)
                setHoverBin(null)
                if (b) place(it.id, b)
              }}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={shakeId?.id === it.id ? { opacity: 1, scale: 1, x: [0, -8, 8, -5, 5, 0] } : { opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.25 } }}
              className="touch-none"
            >
              <button
                type="button"
                data-testid={`item-${it.id}`}
                aria-pressed={selected === it.id}
                onClick={() => setSelected(selected === it.id ? null : it.id)}
                className={`flex cursor-grab items-center gap-2 rounded-xl border px-4 py-3 font-mono text-[14px] text-white transition active:cursor-grabbing ${selected === it.id ? 'border-[var(--world)] bg-[var(--world)]/15 shadow-[0_0_24px_-6px_var(--world)]' : 'border-white/15 bg-[#0a1020]/90 hover:border-white/35'}`}
              >
                <GripVertical size={14} className="text-steel" aria-hidden />
                {it.label}
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      {selected && <p className="mb-4 text-center font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--world)]">Now tap a zone to place it</p>}

      {/* bins */}
      <div className="grid gap-4 sm:grid-cols-2">
        {body.bins.map((b) => {
          const t = TONE[b.tone]
          const inBin = items.filter((it) => placed[it.id] === b.id)
          const hot = hoverBin === b.id
          return (
            <button
              key={b.id}
              type="button"
              ref={(el) => { binRefs.current[b.id] = el }}
              data-testid={`bin-${b.id}`}
              data-bin={b.id}
              onClick={() => selected && place(selected, b.id)}
              aria-label={`Place in ${b.label}`}
              className="relative min-h-[200px] rounded-[24px] border-2 border-dashed p-5 text-left transition-all duration-300"
              style={{ borderColor: hot || selected ? t.c : `${t.c}40`, background: hot ? `${t.c}1f` : `linear-gradient(180deg, ${t.c}10, transparent)`, boxShadow: hot ? `0 0 50px -10px ${t.c}` : undefined }}
            >
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl" style={{ background: `${t.c}20`, color: t.c }}><t.icon size={20} /></div>
                <div>
                  <div className="font-display text-lg font-bold uppercase tracking-[0.12em]" style={{ color: t.c }}>{b.label}</div>
                  <div className="text-[12px] text-mist/60">{b.hint}</div>
                </div>
                <div className="ml-auto font-mono text-xs text-steel">{inBin.length}</div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {inBin.map((it) => (
                  <motion.span key={it.id} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="rounded-lg px-3 py-1.5 font-mono text-[12.5px]" style={{ background: `${t.c}18`, color: '#fff', border: `1px solid ${t.c}50` }}>
                    {it.label}
                  </motion.span>
                ))}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
