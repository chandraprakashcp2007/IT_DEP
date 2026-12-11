import { Award, Crown, Footprints, Lock, Sparkles } from 'lucide-react'
import { badgeInfo } from '../state/progress'
import { WORLD_ICON } from '../worlds/WorldArt'

const EXTRA_ICON: Record<string, typeof Award> = { 'first-mission': Footprints, flawless: Sparkles, 'grand-master': Crown }
const EXTRA_COLOR: Record<string, [string, string]> = { 'first-mission': ['#b4ecff', '#3e7bff'], flawless: ['#ffffff', '#8c72ff'], 'grand-master': ['#fbeec6', '#b88d44'] }

export function BadgeMedal({ id, earned, size = 64 }: { id: string; earned: boolean; size?: number }) {
  const info = badgeInfo(id)
  if (!info) return null
  const Icon = info.world ? WORLD_ICON[info.world.id] : EXTRA_ICON[id] ?? Award
  const [c1, c2] = info.world ? [info.world.accent, info.world.accent2] : EXTRA_COLOR[id] ?? ['#fff', '#888']
  const gid = `bm-${id}`
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }} title={earned ? `${info.name}: ${info.line}` : `${info.name} (locked)`}>
      <svg viewBox="0 0 64 64" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={c1} /><stop offset="1" stopColor={c2} /></linearGradient>
        </defs>
        <polygon points="32,3 57,17.5 57,46.5 32,61 7,46.5 7,17.5" fill={earned ? `url(#${gid})` : '#121722'} opacity={earned ? 0.22 : 1} />
        <polygon points="32,3 57,17.5 57,46.5 32,61 7,46.5 7,17.5" fill="none" stroke={earned ? `url(#${gid})` : 'rgba(255,255,255,0.12)'} strokeWidth="1.6" />
        <polygon points="32,10 51,21 51,43 32,54 13,43 13,21" fill="none" stroke={earned ? c1 : 'rgba(255,255,255,0.06)'} strokeOpacity=".45" strokeWidth=".8" />
      </svg>
      {earned ? (
        <Icon size={size * 0.36} style={{ color: c1, filter: `drop-shadow(0 0 8px ${c1})` }} />
      ) : (
        <Lock size={size * 0.26} className="text-white/25" />
      )}
      <span className="sr-only">{info.name}{earned ? ' (earned)' : ' (locked)'}</span>
    </div>
  )
}
