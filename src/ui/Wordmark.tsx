import { useState } from 'react'
import { useConfig } from '../config/ConfigContext'

/**
 * Institution mark. Shows the authentic logo ONLY if organizers configure `logoUrl`.
 * Otherwise renders a purely typographic wordmark (no fabricated emblem).
 */
export function Wordmark({ compact = false, className = '' }: { compact?: boolean; className?: string }) {
  const cfg = useConfig()
  const [failed, setFailed] = useState(false)
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {cfg.logoUrl && !failed ? (
        <img src={cfg.logoUrl} alt={`${cfg.collegeName} logo`} className={compact ? 'h-9 w-auto' : 'h-11 w-auto'} onError={() => setFailed(true)} />
      ) : (
        <div className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl titanium">
          <span className="font-display text-[13px] font-bold tracking-tight text-chrome">{cfg.collegeShort.slice(0, 4)}</span>
          <span className="absolute -bottom-px left-2 right-2 h-px bg-[linear-gradient(90deg,transparent,var(--color-cyan),transparent)]" />
        </div>
      )}
      {!compact && (
        <div className="leading-tight">
          <div className="font-display text-[13px] font-semibold tracking-[0.08em] text-white">{cfg.eventName.toUpperCase()}</div>
          <div className="font-mono text-[9.5px] uppercase tracking-[0.22em] text-steel">{cfg.collegeShort} · {cfg.location}</div>
        </div>
      )}
    </div>
  )
}
