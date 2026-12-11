import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Flag, Mail, MessageSquare, Shield, ShieldCheck, FileWarning, FileCheck2, RotateCcw } from 'lucide-react'
import type { LevelProps } from '../engine/types'
import { shuffle } from '../logic/scoring'
import { ContinueButton, StageTitle } from './common'

/* ---------------------------- Phishing hotspot ---------------------------- */
export function HotspotLevel({ body, report }: LevelProps<'hotspot'>) {
  const [mi, setMi] = useState(0)
  const [found, setFound] = useState<Set<number>>(new Set())
  const [miss, setMiss] = useState<number | null>(null)
  const totalFlags = body.messages.reduce((n, m) => n + m.segments.filter((s) => s.suspicious).length, 0)
  const before = body.messages.slice(0, mi).reduce((n, m) => n + m.segments.filter((s) => s.suspicious).length, 0)
  const msg = body.messages[mi]
  const need = msg.segments.filter((s) => s.suspicious).length
  const cleared = found.size === need
  useEffect(() => { report.progress(before + found.size, totalFlags) }, [before, found.size]) // eslint-disable-line react-hooks/exhaustive-deps

  const tap = (i: number) => {
    const s = msg.segments[i]
    if (found.has(i) || cleared) return
    if (s.suspicious) {
      const f = new Set(found).add(i)
      setFound(f)
      report.correct({ firstTry: true, note: s.why })
    } else {
      setMiss(i)
      setTimeout(() => setMiss(null), 700)
      report.wrong('That part looks normal. Look for urgency, strange links, odd senders or requests for secrets.')
    }
  }
  const next = () => {
    if (mi + 1 >= body.messages.length) { report.complete(); return }
    setMi(mi + 1); setFound(new Set())
  }
  const Seg = ({ i }: { i: number }) => {
    const s = msg.segments[i]
    const hit = found.has(i)
    return (
      <button type="button" data-testid={`seg-${i}`} onClick={() => tap(i)}
        className={`relative rounded-md px-1 py-0.5 text-left transition-all duration-300 ${hit ? 'bg-warn/20 text-white ring-1 ring-warn/70' : miss === i ? 'bg-white/10' : 'hover:bg-[var(--world)]/10 hover:ring-1 hover:ring-[var(--world)]/40'}`}>
        {hit && <Flag size={12} className="mr-1 inline -translate-y-px text-warn" />}{s.text}
      </button>
    )
  }
  return (
    <div className="mx-auto w-full max-w-2xl">
      <StageTitle kicker={`Message ${mi + 1} of ${body.messages.length} · ${found.size}/${need} red flags found`}>Tap every suspicious part</StageTitle>
      <AnimatePresence mode="wait">
        <motion.div key={mi} initial={{ opacity: 0, rotateX: 12, y: 30 }} animate={{ opacity: 1, rotateX: 0, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.6 }}
          className="overflow-hidden rounded-[22px] border border-white/12 bg-[#f4f6fb] text-[#1a2030] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)]">
          {msg.channel === 'email' ? (
            <>
              <div className="flex items-center gap-2 border-b border-black/10 bg-[#e7ebf3] px-5 py-3 text-[12px] font-semibold uppercase tracking-[0.15em] text-[#4a5470]"><Mail size={15} /> Inbox</div>
              <div className="space-y-3 p-5 text-[15px] leading-relaxed sm:p-6">
                {msg.segments.map((_, i) => <div key={i} className={i === 0 ? 'text-[13px] text-[#4a5470]' : i === 1 ? 'text-lg font-semibold' : ''}><Seg i={i} /></div>)}
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2 border-b border-black/10 bg-[#e7ebf3] px-5 py-3 text-[12px] font-semibold uppercase tracking-[0.15em] text-[#4a5470]"><MessageSquare size={15} /> SMS · {msg.from}</div>
              <div className="p-5 sm:p-6">
                <div className="max-w-[90%] rounded-2xl rounded-tl-sm bg-white p-4 text-[15px] leading-relaxed shadow">
                  {msg.segments.map((_, i) => <span key={i}><Seg i={i} />{' '}</span>)}
                </div>
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>
      {cleared && <ContinueButton onClick={next} label={mi + 1 >= body.messages.length ? 'Finish level' : 'Next message'} />}
    </div>
  )
}

/* ---------------------------- Packet defense ---------------------------- */
interface Packet { uid: number; label: string; threat: boolean; why: string; lane: number; dur: number }

export function DefenseLevel({ body, report }: LevelProps<'defense'>) {
  const [packets, setPackets] = useState<Packet[]>([])
  const [blocked, setBlocked] = useState(0)
  const [shields, setShields] = useState(body.shields)
  const [breached, setBreached] = useState(false)
  const [won, setWon] = useState(false)
  const [pops, setPops] = useState<{ uid: number; lane: number; ok: boolean; text: string }[]>([])
  const queue = useRef<typeof body.packets>([])
  const uid = useRef(0)
  const lanes = typeof window !== 'undefined' && window.innerWidth < 640 ? 3 : 4
  const reduce = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, [])
  const active = !breached && !won
  useEffect(() => { report.progress(blocked, body.goal) }, [blocked]) // eslint-disable-line react-hooks/exhaustive-deps

  const spawn = useCallback(() => {
    if (!queue.current.length) {
      // keep threats frequent: every shuffled cycle has plenty of threats
      queue.current = shuffle(body.packets)
    }
    const p = queue.current.shift()!
    const lane = Math.floor(Math.random() * lanes)
    const dur = (reduce ? 9 : 6.2) - Math.min(blocked, 8) * 0.18
    setPackets((ps) => (ps.some((x) => x.lane === lane) ? ps : [...ps, { ...p, uid: ++uid.current, lane, dur }]))
  }, [body.packets, lanes, reduce, blocked])

  useEffect(() => {
    if (!active) return
    spawn()
    const t = setInterval(spawn, 1250)
    return () => clearInterval(t)
  }, [active, spawn])

  const pop = (lane: number, ok: boolean, text: string) => {
    const id = ++uid.current
    setPops((p) => [...p, { uid: id, lane, ok, text }])
    setTimeout(() => setPops((p) => p.filter((x) => x.uid !== id)), 900)
  }

  const tap = (p: Packet) => {
    if (!active) return
    setPackets((ps) => ps.filter((x) => x.uid !== p.uid))
    if (p.threat) {
      const b = blocked + 1
      setBlocked(b)
      pop(p.lane, true, 'BLOCKED')
      report.correct({ points: 50, note: `${p.label}: ${p.why}` })
      if (b >= body.goal) { setWon(true); setPackets([]); setTimeout(() => report.complete(), 1100) }
    } else {
      pop(p.lane, false, 'SAFE FILE')
      report.wrong(`${p.label} was safe: ${p.why} Only block threats.`)
    }
  }

  const arrive = (p: Packet) => {
    setPackets((ps) => ps.filter((x) => x.uid !== p.uid))
    if (!active) return
    if (p.threat) {
      const s = shields - 1
      setShields(s)
      pop(p.lane, false, 'BREACH')
      report.wrong(`${p.label} got through! ${p.why}`)
      if (s <= 0) { setBreached(true); setPackets([]) }
    } else pop(p.lane, true, 'DELIVERED')
  }

  const restart = () => { setBreached(false); setShields(body.shields); setBlocked(0); setPackets([]); queue.current = [] }

  return (
    <div className="mx-auto w-full max-w-4xl">
      <div className="mb-4 flex flex-wrap items-center justify-center gap-3 sm:gap-6">
        <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/40 px-4 py-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-steel">Threats blocked</span>
          <span className="font-display text-xl font-semibold tabular-nums text-[var(--world)]" data-testid="blocked">{blocked}/{body.goal}</span>
        </div>
        <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-black/40 px-4 py-2" aria-label={`${shields} shields remaining`}>
          <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.2em] text-steel">Shields</span>
          {Array.from({ length: body.shields }, (_, i) => <Shield key={i} size={16} className={i < shields ? 'fill-[var(--world)]/40 text-[var(--world)]' : 'text-white/15'} />)}
        </div>
      </div>

      <div className="relative h-[min(56vh,480px)] overflow-hidden rounded-[26px] border border-white/10 bg-[linear-gradient(180deg,rgba(4,10,24,0.7),rgba(4,14,30,0.92))]" data-testid="arena">
        {/* lanes */}
        <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${lanes}, 1fr)` }}>
          {Array.from({ length: lanes }, (_, i) => <div key={i} className="border-r border-dashed border-[var(--world)]/10 last:border-0" />)}
        </div>
        {/* core */}
        <div className="absolute inset-x-0 bottom-0 h-16 bg-[linear-gradient(0deg,rgba(69,227,255,0.25),transparent)]" />
        <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-2 font-mono text-[10px] uppercase tracking-[0.3em] text-[var(--world)]"><ShieldCheck size={14} /> Core server</div>

        {packets.map((p) => (
          <motion.button
            key={p.uid}
            type="button"
            data-testid="packet"
            data-label={p.label}
            onClick={() => tap(p)}
            initial={{ top: '-12%' }}
            animate={{ top: '84%' }}
            transition={{ duration: p.dur, ease: 'linear' }}
            onAnimationComplete={() => arrive(p)}
            className="absolute z-10 flex -translate-x-1/2 flex-col items-center gap-1 rounded-xl border border-white/20 bg-[#0b1426]/95 px-3 py-2.5 shadow-[0_0_24px_-8px_var(--world)] backdrop-blur transition hover:border-[var(--world)] active:scale-95"
            style={{ left: `${((p.lane + 0.5) / lanes) * 100}%` }}
          >
            {p.label.match(/\.(exe|apk|dll|bat|zip|app|link)$/) ? <FileWarning size={18} className="text-[#ffb547]" /> : <FileCheck2 size={18} className="text-mist" />}
            <span className="max-w-[120px] truncate font-mono text-[12px] text-white">{p.label}</span>
          </motion.button>
        ))}
        <AnimatePresence>
          {pops.map((p) => (
            <motion.div key={p.uid} className={`pointer-events-none absolute top-1/2 z-20 -translate-x-1/2 font-display text-sm font-bold tracking-[0.2em] ${p.ok ? 'text-ok' : 'text-warn'}`}
              style={{ left: `${((p.lane + 0.5) / lanes) * 100}%` }}
              initial={{ opacity: 0, y: 10, scale: 0.8 }} animate={{ opacity: 1, y: -30, scale: 1.1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }}>
              {p.text}
            </motion.div>
          ))}
        </AnimatePresence>

        {breached && (
          <div className="absolute inset-0 z-30 grid place-items-center bg-[rgba(10,4,8,0.8)] backdrop-blur-sm">
            <div className="text-center">
              <div className="font-display text-2xl font-semibold text-white">The firewall needs a reboot!</div>
              <p className="mt-2 text-sm text-mist/70">No worries: every defender learns by trying. You keep your points.</p>
              <button type="button" data-testid="restart-defense" onClick={restart} className="mx-auto mt-5 flex items-center gap-2 rounded-2xl bg-[linear-gradient(180deg,#fff,var(--world))] px-6 py-3 font-display text-xs font-semibold uppercase tracking-[0.2em] text-[#050a12]">
                <RotateCcw size={15} /> Reboot defenses
              </button>
            </div>
          </div>
        )}
        {won && (
          <div className="absolute inset-0 z-30 grid place-items-center bg-[rgba(2,12,14,0.6)]">
            <div className="flex items-center gap-3 font-display text-2xl font-semibold text-ok"><ShieldCheck size={30} /> System secured</div>
          </div>
        )}
      </div>
    </div>
  )
}
