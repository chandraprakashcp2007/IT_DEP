import { motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { Download, Lock, Printer, Share2, Flag, Play, AlertTriangle, Loader2 } from 'lucide-react'
import { useConfig } from '../config/ConfigContext'
import { useProfile, useStore } from '../state/store'
import { useNav } from '../nav'
import { summary, worldProgress } from '../state/progress'
import { WORLDS } from '../games/worlds'
import { buildCertificatePdf, certificateFileName, formatCertificateDate } from '../lib/certificate-pdf'
import { sound } from '../lib/audio'
import { Shell } from '../ui/Shell'
import { Button } from '../ui/Button'
import { Panel, Label } from '../ui/Panel'
import { Meter } from '../ui/ProgressRing'
import { Burst } from '../ui/Burst'
import { EASE } from '../ui/motion'
import type { EventConfig } from '../config/event'

export default function Certificate() {
  const profile = useProfile()
  const s = summary(profile)
  return <Shell active="certificate">{s.eligible ? <Unlocked /> : <Locked />}</Shell>
}

function Locked() {
  const profile = useProfile()
  const { go } = useNav()
  const s = summary(profile)
  return (
    <div className="grid items-center gap-8 lg:grid-cols-[1.2fr_1fr]">
      <div className="relative">
        <div className="pointer-events-none select-none blur-[6px] saturate-50" aria-hidden>
          <CertificateArt cfg={useConfig()} name={profile.name} date="—" id="KIOT-FV-XXXX" points={0} />
        </div>
        <div className="absolute inset-0 grid place-items-center">
          <div className="grid h-20 w-20 place-items-center rounded-3xl border border-gold/40 bg-black/60 backdrop-blur"><Lock size={30} className="text-gold" /></div>
        </div>
      </div>
      <Panel className="p-7">
        <Label className="!text-gold/80">Certificate locked</Label>
        <h1 className="mt-3 font-display text-3xl font-semibold text-white">Complete all 25 levels to unlock your certificate.</h1>
        <p className="mt-3 text-mist/70">Your certificate will carry your name exactly as you entered it: <span className="text-white">{profile.name}</span>.</p>
        <div className="mt-6 space-y-4">
          {WORLDS.map((w) => {
            const wp = worldProgress(profile, w.id)
            return (
              <div key={w.id}>
                <div className="mb-1.5 flex justify-between text-sm"><span className="text-white">{w.title}</span><span className="font-mono text-steel">{wp.completed}/5</span></div>
                <Meter value={wp.ratio} color={w.accent} />
              </div>
            )
          })}
        </div>
        <div className="mt-6 font-mono text-[11px] uppercase tracking-[0.2em] text-steel">{s.levels}/25 levels · {25 - s.levels} to go</div>
        <Button className="mt-6 w-full" icon={<Play size={16} fill="currentColor" />} onClick={() => go({ name: 'dashboard' })}>Continue playing</Button>
      </Panel>
    </div>
  )
}

function Unlocked() {
  const cfg = useConfig()
  const profile = useProfile()
  const { issueCertificate } = useStore()
  const { go } = useNav()
  const s = summary(profile)
  const cert = profile.certificate && profile.certificate.name === profile.name ? profile.certificate : null
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const canShare = useMemo(() => typeof navigator !== 'undefined' && 'share' in navigator && 'canShare' in navigator, [])
  useEffect(() => { if (!cert) issueCertificate() }, [cert, issueCertificate])
  useEffect(() => { sound.play('certificate') }, [])
  if (!cert) return null
  const date = formatCertificateDate(cfg, cert.issuedAt)
  const data = { name: profile.name, id: cert.id, date, points: s.points }

  const download = async () => {
    setBusy(true); setError(null)
    try {
      const doc = await buildCertificatePdf(cfg, data)
      doc.save(certificateFileName(profile.name))
    } catch (e) {
      console.error(e)
      setError('The PDF could not be generated. Please try again.')
    } finally { setBusy(false) }
  }
  const share = async () => {
    try {
      const doc = await buildCertificatePdf(cfg, data)
      const file = new File([doc.output('blob')], certificateFileName(profile.name), { type: 'application/pdf' })
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: `${cfg.eventName} Certificate`, text: `I completed all 25 levels of ${cfg.eventName}!` })
      else await download()
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setError('Sharing is not available here. Use Download instead.')
    }
  }

  return (
    <div>
      <Burst colors={['#d8b36a', '#fbeec6', '#45e3ff', '#ffffff']} count={160} origin={{ x: 0.5, y: 0.35 }} />
      <motion.div className="mb-8 text-center" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE }}>
        <Label className="!text-gold">Achievement unlocked</Label>
        <h1 className="mt-3 font-display text-[clamp(28px,4vw,48px)] font-semibold text-white">Your certificate is ready, <span className="text-gold">{profile.name}</span>.</h1>
      </motion.div>
      <motion.div className="mx-auto max-w-5xl" initial={{ opacity: 0, y: 60, rotateX: 18, scale: 0.94 }} animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }} transition={{ duration: 1.4, ease: EASE, delay: 0.3 }} style={{ perspective: 1200 }}>
        <div className="sweep relative rounded-[6px] shadow-[0_50px_120px_-30px_rgba(216,179,106,0.45),0_30px_60px_-20px_rgba(0,0,0,0.9)]">
          <CertificateArt cfg={cfg} {...data} printId />
        </div>
      </motion.div>
      <div className="mx-auto mt-8 flex max-w-3xl flex-wrap justify-center gap-3">
        <Button variant="gold" size="lg" icon={busy ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />} onClick={download} disabled={busy} data-testid="download-pdf">Download PDF</Button>
        <Button variant="ghost" size="lg" icon={<Printer size={18} />} onClick={() => window.print()}>Print</Button>
        {canShare && <Button variant="ghost" size="lg" icon={<Share2 size={18} />} onClick={share}>Share</Button>}
        <Button variant="primary" size="lg" icon={<Flag size={18} />} onClick={() => go({ name: 'farewell' })}>Finish journey</Button>
      </div>
      {error && (
        <div role="alert" className="mx-auto mt-4 flex max-w-md items-center gap-3 rounded-xl border border-warn/40 bg-warn/10 p-3 text-sm text-white">
          <AlertTriangle size={16} className="text-warn" /> {error}
          <button onClick={download} className="ml-auto font-semibold text-white underline">Retry</button>
        </div>
      )}
      <p className="mx-auto mt-6 max-w-xl text-center text-[12px] text-steel">
        Certificate ID <span className="font-mono text-mist">{cert.id}</span> · Generated on this device as a participation certificate (not server-verified). Final design subject to departmental approval.
      </p>
    </div>
  )
}

/** On-screen certificate that mirrors the PDF layout. Sized with container units so it scales and prints. */
export function CertificateArt({ cfg, name, date, id, points, printId }: { cfg: EventConfig; name: string; date: string; id: string; points: number; printId?: boolean }) {
  const nameSize = name.length > 30 ? 3.6 : name.length > 20 ? 4.4 : 5.2
  return (
    <div id={printId ? 'certificate-print' : undefined} className="relative aspect-[297/210] w-full overflow-hidden bg-[#060d20] [container-type:inline-size] [print-color-adjust:exact] [-webkit-print-color-adjust:exact]">
      <div className="absolute inset-[3.7cqw] bg-[#fcfaf4]">
        <div className="absolute inset-[1.2cqw] border-[0.3cqw] border-[#b8914a]" />
        <div className="absolute inset-[1.85cqw] border-[0.08cqw] border-[#b8914a]" />
        {(['left-[2.7cqw] top-[2.7cqw]', 'right-[2.7cqw] top-[2.7cqw] -scale-x-100', 'left-[2.7cqw] bottom-[2.7cqw] -scale-y-100', 'right-[2.7cqw] bottom-[2.7cqw] scale-[-1]'] as const).map((pos) => (
          <svg key={pos} viewBox="0 0 20 20" className={`absolute h-[5.4cqw] w-[5.4cqw] ${pos}`} aria-hidden>
            <path d="M0 0 H16 M0 0 V16 M3 3 H11 M3 3 V11" stroke="#b8914a" strokeWidth=".6" fill="none" />
            <rect x="5" y="5" width="2.2" height="2.2" fill="#b8914a" /><circle cx="16" cy="0" r=".8" fill="#b8914a" /><circle cx="0" cy="16" r=".8" fill="#b8914a" />
          </svg>
        ))}
        <div className="absolute inset-0 flex flex-col items-center px-[8cqw] pt-[4.2cqw] text-center">
          {cfg.logoUrl && <img src={cfg.logoUrl} alt="" className="mb-[0.6cqw] h-[4.6cqw] w-auto" />}
          <div className="font-serif text-[2.75cqw] font-semibold uppercase leading-none tracking-[0.12em] text-[#0b1634]">{cfg.collegeName}</div>
          <div className="mt-[0.9cqw] font-sans text-[1.15cqw] font-bold uppercase tracking-[0.5em] text-[#b8914a]">{cfg.location}</div>
          <div className="mt-[0.7cqw] font-sans text-[0.95cqw] uppercase tracking-[0.28em] text-[#262e42]">{cfg.department}</div>
          <div className="my-[1.6cqw] flex items-center gap-[1cqw]"><span className="h-px w-[13cqw] bg-[#b8914a]" /><span className="h-[1cqw] w-[1cqw] rotate-45 bg-[#b8914a]" /><span className="h-px w-[13cqw] bg-[#b8914a]" /></div>
          <div className="font-serif text-[3.7cqw] font-semibold uppercase leading-none tracking-[0.14em] text-[#0b1634]">{cfg.certificate.title}</div>
          <div className="mt-[1.4cqw] font-serif text-[1.55cqw] italic text-[#262e42]">{cfg.certificate.presentedLine}</div>
          <div className="mt-[1.2cqw] font-serif font-semibold italic leading-tight text-[#0b1634]" style={{ fontSize: `${nameSize}cqw` }} data-testid="certificate-name">{name}</div>
          <div className="mt-[0.4cqw] h-[0.15cqw] w-[38cqw] bg-[linear-gradient(90deg,transparent,#dec080,transparent)]" />
          <div className="mt-[1.3cqw] font-serif text-[1.45cqw] text-[#262e42]">for successfully completing the</div>
          <div className="mt-[0.5cqw] font-sans text-[1.75cqw] font-bold uppercase tracking-[0.25em] text-[#0b1634]">{cfg.eventName}</div>
          <div className="mt-[0.3cqw] font-sans text-[1.05cqw] font-bold uppercase tracking-[0.2em] text-[#b8914a]">Interactive Technology Gaming Experience</div>
          <div className="mt-[1cqw] font-serif text-[1.35cqw] italic text-[#262e42]">and demonstrating enthusiasm for</div>
          <div className="mt-[0.5cqw] flex flex-wrap items-center justify-center gap-x-[1.2cqw] font-sans text-[1.1cqw] font-bold uppercase tracking-[0.08em] text-[#0b1634]">
            {cfg.certificate.enthusiasmFor.map((t, i) => <span key={t} className="flex items-center gap-[1.2cqw]">{i > 0 && <span className="h-[0.45cqw] w-[0.45cqw] rounded-full bg-[#b8914a]" />}{t}</span>)}
          </div>
          <div className="mt-[1cqw] font-serif text-[1.4cqw] italic text-[#262e42]">{cfg.certificate.congratulations}</div>
        </div>
        <div className="absolute bottom-[3.4cqw] left-[9cqw] w-[21cqw] text-center">
          <div className="font-serif text-[1.5cqw] font-semibold text-[#0b1634]">{date}</div>
          <div className="mt-[0.3cqw] h-px w-full bg-[#0b1634]" />
          <div className="mt-[0.5cqw] font-sans text-[0.85cqw] uppercase tracking-[0.3em] text-[#262e42]">Date</div>
        </div>
        <div className="absolute bottom-[2.4cqw] left-1/2 grid h-[7.4cqw] w-[7.4cqw] -translate-x-1/2 place-items-center rounded-full border-[0.25cqw] border-[#b8914a]">
          <div className="text-center leading-none">
            <div className="font-serif text-[1.8cqw] font-bold text-[#0b1634]">25/25</div>
            <div className="mt-[0.3cqw] font-sans text-[0.6cqw] font-bold tracking-[0.2em] text-[#b8914a]">LEVELS</div>
          </div>
        </div>
        <div className="absolute bottom-[0.9cqw] left-1/2 -translate-x-1/2 font-sans text-[0.7cqw] uppercase tracking-[0.15em] text-[#262e42]">{points.toLocaleString('en-IN')} points</div>
        <div className="absolute bottom-[2.4cqw] right-[9cqw] w-[21cqw] text-center">
          <div className="h-px w-full bg-[#0b1634]" />
          <div className="mt-[0.6cqw] font-serif text-[1.5cqw] font-semibold text-[#0b1634]">{cfg.hodName}</div>
          <div className="mt-[0.2cqw] font-sans text-[0.85cqw] text-[#262e42]">{cfg.hodTitle}</div>
        </div>
      </div>
      <div className="absolute bottom-[1.1cqw] left-[4cqw] font-sans text-[0.75cqw] uppercase tracking-[0.12em] text-[#b0bcd6]">Certificate ID {id}</div>
      <div className="absolute bottom-[1.1cqw] right-[4cqw] font-sans text-[0.75cqw] text-[#b0bcd6]">{cfg.certificate.disclaimer}</div>
    </div>
  )
}
