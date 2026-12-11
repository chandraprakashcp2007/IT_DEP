import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Rocket, ShieldCheck } from 'lucide-react'
import { useConfig } from '../config/ConfigContext'
import { useProfile } from '../state/store'
import { useNav } from '../nav'
import { sound } from '../lib/audio'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { EASE } from '../ui/motion'

export function nameSize(name: string): string {
  const n = name.length
  if (n <= 12) return 'clamp(44px, 10vw, 132px)'
  if (n <= 20) return 'clamp(36px, 7.4vw, 104px)'
  if (n <= 30) return 'clamp(28px, 5.4vw, 78px)'
  return 'clamp(24px, 4.2vw, 60px)'
}

export default function Welcome({ returning }: { returning: boolean }) {
  const cfg = useConfig()
  const profile = useProfile()
  const { go } = useNav()
  const [popup, setPopup] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => { setPopup(true); sound.play('achievement') }, 3400)
    return () => clearTimeout(t)
  }, [])

  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden px-5 py-16">
      {/* expanding energy rings */}
      <div aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center">
        {[0, 1, 2].map((i) => (
          <motion.div key={i} className="absolute rounded-full border border-cyan/30" style={{ width: '40vmin', height: '40vmin' }}
            initial={{ scale: 0.2, opacity: 0.9 }} animate={{ scale: 3.2, opacity: 0 }} transition={{ duration: 3, delay: 0.2 + i * 0.5, ease: 'easeOut' }} />
        ))}
      </div>

      <div className="relative w-full max-w-6xl text-center">
        <motion.div className="mx-auto mb-8 flex w-fit items-center gap-3 rounded-full border border-ok/40 bg-ok/10 px-5 py-2" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, ease: EASE }}>
          <ShieldCheck size={16} className="text-ok" />
          <span className="font-mono text-[11px] uppercase tracking-[0.4em] text-ok">Access granted</span>
        </motion.div>

        <motion.div className="font-display text-[clamp(14px,1.8vw,22px)] font-medium uppercase tracking-[0.5em] text-ice/80" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.3, ease: EASE }}>
          {returning ? 'Welcome back,' : 'Welcome,'}
        </motion.div>

        <motion.h1
          className="mx-auto mt-3 max-w-full break-words font-display font-bold uppercase leading-[0.95] tracking-[-0.01em]"
          style={{ fontSize: nameSize(profile.name) }}
          initial={{ opacity: 0, scale: 1.12, filter: 'blur(18px)', letterSpacing: '0.2em' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)', letterSpacing: '-0.01em' }}
          transition={{ duration: 1.6, delay: 0.5, ease: EASE }}
        >
          <span className="text-ice drop-shadow-[0_0_40px_rgba(69,227,255,0.35)]">{profile.name}</span>
        </motion.h1>

        <motion.div className="mx-auto my-8 h-px w-[min(560px,80vw)] bg-[linear-gradient(90deg,transparent,rgba(216,179,106,0.9),transparent)]" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.2, delay: 1.3, ease: EASE }} />

        <motion.p className="font-display text-[clamp(18px,2.6vw,34px)] font-light tracking-[0.12em] text-white" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 1.6, ease: EASE }}>
          YOUR FUTURE <span className="text-gold font-medium">STARTS HERE.</span>
        </motion.p>
        <motion.p className="mx-auto mt-4 max-w-xl text-[15px] text-mist/75" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 2.1 }}>
          {returning ? 'Your saved progress has been restored. Let’s pick up where you left off.' : 'You are now entering the world of technology.'}
        </motion.p>
        <motion.div className="hud-label mt-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 2.5 }}>
          {cfg.department} · Your mission starts now
        </motion.div>

        <motion.div className="mt-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.9 }}>
          <Button variant="ghost" onClick={() => setPopup(true)}>Continue</Button>
        </motion.div>
      </div>

      <Modal open={popup} onClose={() => go({ name: 'dashboard' })} labelledBy="mission-title" dismissible={false}>
        <div className="text-center">
          <motion.div className="mx-auto mb-6 grid h-20 w-20 place-items-center rounded-3xl border border-gold/40 bg-[radial-gradient(circle,rgba(216,179,106,0.25),transparent_70%)]" initial={{ rotate: -20, scale: 0.6 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 160, damping: 12 }}>
            <Rocket className="text-gold" size={34} />
          </motion.div>
          <div className="hud-label !text-gold/80">Mission access granted</div>
          <h2 id="mission-title" className="mt-3 font-display text-[26px] font-semibold leading-tight text-white">
            You have entered {cfg.eventName}.
          </h2>
          <p className="mx-auto mt-3 max-w-sm text-[15px] text-mist/75">Five worlds. Twenty-five missions. One certificate with your name on it.</p>
          <div className="mt-5 font-display text-sm font-semibold uppercase tracking-[0.35em] text-ice">Explore · Learn · Play · Achieve</div>
          <Button className="mt-8 w-full" size="lg" data-autofocus onClick={() => { sound.unlock(); go({ name: 'dashboard' }) }}>
            Let’s begin
          </Button>
        </div>
      </Modal>
    </div>
  )
}
