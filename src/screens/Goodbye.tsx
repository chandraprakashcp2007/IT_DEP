import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useConfig } from '../config/ConfigContext'
import { useNav } from '../nav'
import { useStore } from '../state/store'
import { firstName } from '../lib/name'
import { sound } from '../lib/audio'
import { EASE } from '../ui/motion'

const AUTO_RESTART_S = 20

export default function Goodbye({ name }: { name: string }) {
  const cfg = useConfig()
  const { go } = useNav()
  const { signOut } = useStore()
  const [left, setLeft] = useState(AUTO_RESTART_S)
  // Sign out only once this screen is mounted: the previous screen is still on
  // screen during its exit animation and needs the active profile until then.
  useEffect(() => { signOut() }, [signOut])
  useEffect(() => { sound.play('whoosh') }, [])
  useEffect(() => {
    const t = setInterval(() => setLeft((x) => x - 1), 1000)
    return () => clearInterval(t)
  }, [])
  useEffect(() => { if (left <= 0) go({ name: 'intro' }) }, [left, go])

  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden px-5">
      {/* collapsing rings */}
      <div className="pointer-events-none absolute inset-0 grid place-items-center" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <motion.div key={i} className="absolute rounded-full border border-gold/30" style={{ width: '120vmin', height: '120vmin' }}
            initial={{ scale: 1.4 - i * 0.2, opacity: 0 }} animate={{ scale: 0.05, opacity: [0, 0.8, 0] }} transition={{ duration: 3.2, delay: i * 0.35, ease: 'easeIn' }} />
        ))}
        <motion.div className="absolute h-3 w-3 rounded-full bg-white" initial={{ scale: 0, opacity: 0 }} animate={{ scale: [0, 1.6, 1], opacity: [0, 1, 0.8] }} transition={{ delay: 2.6, duration: 1.2 }} style={{ boxShadow: '0 0 60px 20px rgba(216,179,106,0.6)' }} />
      </div>
      <div className="relative max-w-4xl text-center">
        <motion.h1 className="break-words font-display text-[clamp(36px,7vw,96px)] font-bold uppercase leading-[0.95]"
          initial={{ opacity: 0, letterSpacing: '0.3em', filter: 'blur(14px)' }} animate={{ opacity: 1, letterSpacing: '0em', filter: 'blur(0px)' }} transition={{ duration: 1.8, ease: EASE, delay: 0.4 }}>
          <span className="text-chrome">Goodbye,</span><br /><span className="text-ice">{firstName(name)}!</span>
        </motion.h1>
        <motion.p className="mt-7 font-display text-[clamp(14px,1.6vw,20px)] uppercase tracking-[0.2em] text-white/85" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6, duration: 1 }}>
          Thank you for being part of {cfg.eventName}.
        </motion.p>
        <motion.p className="mt-4 font-display text-[clamp(16px,2vw,26px)] font-light uppercase tracking-[0.14em] text-gold" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.4, duration: 1 }}>
          Your future starts with your curiosity.
        </motion.p>
        <motion.div className="mt-10 font-display text-3xl font-semibold uppercase tracking-[0.3em] text-white" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 3.2, duration: 1, ease: EASE }}>
          See you again!
        </motion.div>
        <motion.div className="mt-12 flex flex-col items-center gap-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 4 }}>
          <button onClick={() => { sound.play('click'); go({ name: 'entry' }) }} className="rounded-full border border-white/20 bg-white/5 px-6 py-3 font-display text-[12px] font-semibold uppercase tracking-[0.25em] text-white backdrop-blur transition hover:border-cyan/60 hover:bg-cyan/10">
            Start a new journey
          </button>
          <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-steel">Restarting in {Math.max(0, left)}s · progress saved on this device</div>
        </motion.div>
      </div>
    </div>
  )
}
