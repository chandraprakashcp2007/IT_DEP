import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Fingerprint, ShieldCheck } from 'lucide-react'
import { useConfig } from '../config/ConfigContext'
import { useStore } from '../state/store'
import { useNav } from '../nav'
import { NAME_MAX, validateName } from '../lib/name'
import { sound } from '../lib/audio'
import { Button } from '../ui/Button'
import { Wordmark } from '../ui/Wordmark'
import { EASE, rise } from '../ui/motion'

const SCAN_STEPS = ['Verifying identity', 'Calibrating your experience', 'Unlocking five worlds', 'Access granted']

export default function Entry() {
  const cfg = useConfig()
  const { signIn } = useStore()
  const { go } = useNav()
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [focused, setFocused] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [step, setStep] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => { const t = setTimeout(() => inputRef.current?.focus(), 900); return () => clearTimeout(t) }, [])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (scanning) return
    sound.unlock()
    const r = validateName(value)
    if (!r.ok) { setError(r.error); sound.play('wrong'); inputRef.current?.focus(); return }
    setError(null)
    setValue(r.name)
    setScanning(true)
    sound.play('scan')
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const per = reduce ? 200 : 620
    SCAN_STEPS.forEach((_, i) => setTimeout(() => { setStep(i); if (i === SCAN_STEPS.length - 1) sound.play('granted'); else sound.play('type') }, i * per))
    setTimeout(() => {
      const { returning } = signIn(r.name)
      go({ name: 'welcome', returning })
    }, SCAN_STEPS.length * per + 500)
  }

  return (
    <div className="relative flex min-h-dvh flex-col">
      <header className="flex items-center justify-between px-5 py-5 sm:px-10 sm:py-7">
        <Wordmark />
        <div className="hidden items-center gap-2 font-mono text-[10px] uppercase tracking-[0.3em] text-steel sm:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-ok shadow-[0_0_10px_var(--color-ok)] anim-pulse" /> Secure terminal · IT-01
        </div>
      </header>

      <div className="relative mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center gap-10 px-5 pb-12 sm:px-10 lg:grid-cols-[1fr_minmax(0,520px)_1fr]">
        {/* left HUD */}
        <motion.aside className="hidden space-y-4 lg:block" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 1.2, delay: 0.6, ease: EASE }} aria-hidden>
          {[
            ['System', 'Online'],
            ['Worlds', '05 ready'],
            ['Levels', '25 armed'],
            ['Reward', 'Certificate'],
          ].map(([k, v], i) => (
            <div key={k} className="flex w-56 items-center justify-between border-l border-cyan/30 py-1.5 pl-4">
              <span className="hud-label !text-[9.5px] !text-steel">{k}</span>
              <span className="font-mono text-[11px] tracking-[0.15em] text-ice" style={{ opacity: 0.9 - i * 0.1 }}>{v}</span>
            </div>
          ))}
        </motion.aside>

        <div>
          <motion.div initial="initial" animate="animate" className="mb-8 text-center">
            <motion.div variants={rise} custom={0} className="hud-label mb-4">{cfg.collegeName} · {cfg.location}</motion.div>
            <motion.h1 variants={rise} custom={1} className="font-display text-[clamp(34px,6vw,64px)] font-semibold leading-[0.98] tracking-[-0.02em] text-chrome">
              Your journey<br />starts here.
            </motion.h1>
            <motion.p variants={rise} custom={2} className="mt-4 font-display text-sm uppercase tracking-[0.32em] text-ice/80">Welcome to {cfg.eventName}</motion.p>
          </motion.div>

          <motion.form
            onSubmit={submit}
            noValidate
            initial={{ opacity: 0, y: 30, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1, delay: 0.35, ease: EASE }}
            className="edge-glow smoke relative overflow-hidden rounded-[28px] p-6 sm:p-9"
            aria-describedby="entry-help"
          >
            <Corners />
            <p id="entry-help" className="text-center text-[15px] leading-relaxed text-mist/80">
              Welcome to {cfg.collegeName}.<br className="hidden sm:block" /> Enter your name to activate your experience.
            </p>

            <label htmlFor="student-name" className="hud-label mt-8 block">Your name</label>
            <div className="relative mt-3">
              <div className={`pointer-events-none absolute -inset-px rounded-2xl transition-opacity duration-500 ${focused ? 'opacity-100' : 'opacity-0'}`} style={{ background: 'conic-gradient(from var(--a, 0deg), transparent 0 60%, var(--color-cyan) 75%, #ffffff 80%, var(--color-violet) 88%, transparent 100%)', animation: focused ? 'spin-border 3.2s linear infinite' : undefined }} />
              <div className="relative rounded-2xl bg-[#060a15]">
                <Fingerprint size={20} className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${focused ? 'text-cyan' : 'text-steel'}`} aria-hidden />
                <input
                  ref={inputRef}
                  id="student-name"
                  name="name"
                  autoComplete="name"
                  autoCapitalize="words"
                  spellCheck={false}
                  maxLength={NAME_MAX + 10}
                  value={value}
                  disabled={scanning}
                  aria-invalid={!!error}
                  aria-describedby={error ? 'name-error' : undefined}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  onChange={(e) => { setValue(e.target.value); if (error) setError(null); sound.play('type') }}
                  placeholder="e.g. Chandra Prakash"
                  className="h-16 w-full rounded-2xl border border-white/10 bg-transparent pl-12 pr-16 font-display text-lg tracking-wide text-white placeholder:text-steel/50 focus:border-transparent focus:outline-none disabled:opacity-70 sm:text-xl"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 font-mono text-[10px] text-steel/70" aria-hidden>{value.trim().length}/{NAME_MAX}</span>
              </div>
            </div>
            <AnimatePresence>
              {error && (
                <motion.p id="name-error" role="alert" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-3 text-sm text-[#ff9aa8]">
                  {error}
                </motion.p>
              )}
            </AnimatePresence>

            <Button type="submit" size="lg" className="mt-7 w-full" iconRight={<ArrowRight size={18} />} disabled={scanning}>
              Initialize my journey
            </Button>
            <p className="mt-4 text-center text-[11.5px] text-steel">No password, no registration. Just your name for your certificate.</p>

            {/* Scan overlay */}
            <AnimatePresence>
              {scanning && (
                <motion.div className="absolute inset-0 z-10 grid place-items-center bg-[rgba(4,7,15,0.92)] backdrop-blur" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="status" aria-live="assertive">
                  <motion.div className="absolute inset-x-0 h-24 bg-[linear-gradient(180deg,transparent,rgba(69,227,255,0.25),transparent)]" initial={{ top: '-20%' }} animate={{ top: '110%' }} transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }} />
                  <div className="relative w-full max-w-xs px-6">
                    <div className="mx-auto mb-6 grid h-16 w-16 place-items-center rounded-2xl border border-cyan/40 bg-cyan/10">
                      {step === SCAN_STEPS.length - 1 ? <ShieldCheck className="text-ok" size={28} /> : <Fingerprint className="text-cyan anim-pulse" size={28} />}
                    </div>
                    <ul className="space-y-2.5 font-mono text-[11px] uppercase tracking-[0.2em]">
                      {SCAN_STEPS.map((s, i) => (
                        <li key={s} className={`flex items-center justify-between transition-opacity ${i <= step ? 'opacity-100' : 'opacity-25'}`}>
                          <span className={i === SCAN_STEPS.length - 1 && i <= step ? 'text-ok' : 'text-ice'}>{s}</span>
                          <span className={i < step || step === SCAN_STEPS.length - 1 ? 'text-ok' : 'text-steel'}>{i < step || (step === SCAN_STEPS.length - 1) ? 'OK' : i === step ? '…' : ''}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.form>
        </div>

        {/* right HUD */}
        <motion.aside className="hidden justify-self-end text-right lg:block" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 1.2, delay: 0.8, ease: EASE }} aria-hidden>
          <div className="font-display text-[64px] font-light leading-none text-white/90">05</div>
          <div className="hud-label mt-1">Worlds to explore</div>
          <div className="ml-auto my-6 h-px w-40 bg-[linear-gradient(90deg,transparent,rgba(180,236,255,0.5))]" />
          <div className="font-display text-[64px] font-light leading-none text-white/90">25</div>
          <div className="hud-label mt-1">Missions to master</div>
          <div className="ml-auto my-6 h-px w-40 bg-[linear-gradient(90deg,transparent,rgba(216,179,106,0.5))]" />
          <div className="font-display text-[64px] font-light leading-none text-gold">01</div>
          <div className="hud-label mt-1 !text-gold/80">Certificate to earn</div>
        </motion.aside>
      </div>

      <footer className="px-5 pb-6 text-center font-mono text-[10px] uppercase tracking-[0.3em] text-steel/70 sm:px-10">
        {cfg.department} · {cfg.tagline}
      </footer>
      <style>{`@property --a { syntax: '<angle>'; inherits: false; initial-value: 0deg; } @keyframes spin-border { to { --a: 360deg; } }`}</style>
    </div>
  )
}

function Corners() {
  const c = 'absolute h-5 w-5 border-cyan/60'
  return (
    <div aria-hidden className="pointer-events-none">
      <span className={`${c} left-4 top-4 border-l border-t`} />
      <span className={`${c} right-4 top-4 border-r border-t`} />
      <span className={`${c} bottom-4 left-4 border-b border-l`} />
      <span className={`${c} bottom-4 right-4 border-b border-r`} />
    </div>
  )
}
