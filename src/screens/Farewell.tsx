import { motion } from 'framer-motion'
import { useState } from 'react'
import { Download, LogOut, RotateCcw, Loader2 } from 'lucide-react'
import { useConfig } from '../config/ConfigContext'
import { useProfile } from '../state/store'
import { useNav } from '../nav'
import { summary } from '../state/progress'
import { buildCertificatePdf, certificateFileName, formatCertificateDate } from '../lib/certificate-pdf'
import { Button } from '../ui/Button'
import { EASE } from '../ui/motion'

const LINES = ['You explored technology.', 'You challenged your mind.', 'You discovered cybersecurity.', 'You experienced programming.', 'You explored electronics.', 'You unlocked your future.']

export default function Farewell() {
  const cfg = useConfig()
  const profile = useProfile()
  const { go } = useNav()
  const s = summary(profile)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState(false)

  const download = async () => {
    if (!profile.certificate) { go({ name: 'certificate' }); return }
    setBusy(true); setErr(false)
    try {
      const doc = await buildCertificatePdf(cfg, { name: profile.name, id: profile.certificate.id, date: formatCertificateDate(cfg, profile.certificate.issuedAt), points: s.points })
      doc.save(certificateFileName(profile.name))
    } catch { setErr(true) } finally { setBusy(false) }
  }

  return (
    <div className="relative grid min-h-dvh place-items-center px-5 py-16">
      <div className="w-full max-w-4xl text-center">
        <motion.div className="hud-label !text-gold" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}>Journey complete</motion.div>
        <motion.h1 className="mt-4 break-words font-display text-[clamp(32px,6vw,80px)] font-bold uppercase leading-[0.95] tracking-[-0.01em]"
          initial={{ opacity: 0, y: 20, filter: 'blur(12px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 1.4, ease: EASE }}>
          <span className="text-chrome">Thank you,</span><br /><span className="text-gold">{profile.name}!</span>
        </motion.h1>
        <motion.p className="mx-auto mt-6 max-w-2xl font-display text-[clamp(15px,1.6vw,20px)] uppercase tracking-[0.16em] text-ice/90" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8, duration: 1 }}>
          {s.eligible ? `You have successfully completed your ${cfg.eventName} journey.` : `Thank you for exploring ${cfg.eventName}.`}
        </motion.p>
        <ul className="mx-auto mt-10 grid max-w-2xl gap-2 sm:grid-cols-2">
          {LINES.map((l, i) => (
            <motion.li key={l} className="rounded-xl border border-white/[0.07] bg-white/[0.03] px-4 py-3 font-display text-[15px] text-white/90 backdrop-blur"
              initial={{ opacity: 0, x: i % 2 ? 20 : -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.2 + i * 0.18, duration: 0.8, ease: EASE }}>
              {l}
            </motion.li>
          ))}
        </ul>
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 2.5, duration: 1, ease: EASE }} className="mt-12">
          <div className="font-display text-[clamp(22px,3vw,38px)] font-semibold uppercase text-white">But this is just the beginning!</div>
          <div className="mt-3 font-display text-sm font-semibold uppercase tracking-[0.4em] text-cyan">Keep learning · Keep exploring · Keep innovating</div>
          <p className="mx-auto mt-8 max-w-xl text-[15px] uppercase leading-relaxed tracking-[0.12em] text-mist/75">
            We hope to welcome you again at<br />
            <span className="font-semibold text-white">{cfg.collegeName}</span><br />
            <span className="text-gold">{cfg.department}</span>
          </p>
        </motion.div>
        <motion.div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 3 }}>
          {s.eligible && <Button variant="gold" size="lg" icon={busy ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />} onClick={download} disabled={busy}>Download certificate</Button>}
          <Button variant="ghost" size="lg" icon={<RotateCcw size={18} />} onClick={() => go({ name: 'dashboard' })}>Play again</Button>
          <Button variant="primary" size="lg" icon={<LogOut size={18} />} onClick={() => go({ name: 'goodbye', name2: profile.name })}>Exit experience</Button>
        </motion.div>
        {err && <p role="alert" className="mt-4 text-sm text-[#ff9aa8]">The certificate could not be generated. Please try again.</p>}
      </div>
    </div>
  )
}
