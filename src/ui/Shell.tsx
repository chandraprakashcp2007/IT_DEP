import type { ReactNode } from 'react'
import { Award, FileBadge2, LayoutGrid, LogOut, Settings2, Volume2, VolumeX } from 'lucide-react'
import { useNav } from '../nav'
import { useStore } from '../state/store'
import { sound } from '../lib/audio'
import { summary } from '../state/progress'
import { Wordmark } from './Wordmark'
import { IconButton } from './Button'

type Tab = 'dashboard' | 'achievements' | 'certificate'

export function Shell({ active, children, aside }: { active: Tab; children: ReactNode; aside?: ReactNode }) {
  const { go, openSettings, requestExit } = useNav()
  const { profile, settings, updateSettings } = useStore()
  const s = profile ? summary(profile) : null
  const items = [
    { id: 'dashboard' as const, label: 'Worlds', icon: LayoutGrid },
    { id: 'achievements' as const, label: 'Achievements', icon: Award },
    { id: 'certificate' as const, label: 'Certificate', icon: FileBadge2 },
  ]
  const toggleMute = () => { sound.unlock(); const m = !settings.muted; updateSettings({ muted: m }); sound.setMuted(m) }

  return (
    <div className="relative min-h-dvh pb-24 lg:pb-0">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[rgba(4,6,13,0.55)] backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1680px] items-center justify-between gap-4 px-4 sm:h-[72px] sm:px-6 lg:pl-[104px]">
          <Wordmark />
          <div className="flex items-center gap-2 sm:gap-3">
            {s && (
              <div className="hidden items-center gap-5 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2 md:flex">
                <Stat label="Points" value={s.points.toLocaleString('en-IN')} />
                <span className="h-6 w-px bg-white/10" />
                <Stat label="Levels" value={`${s.levels}/25`} />
              </div>
            )}
            <IconButton label={settings.muted ? 'Unmute sound' : 'Mute sound'} onClick={toggleMute}>
              {settings.muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </IconButton>
            <IconButton label="Settings" onClick={openSettings}><Settings2 size={18} /></IconButton>
            {profile && (
              <div className="hidden items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] py-1.5 pl-1.5 pr-4 sm:flex">
                <div className="grid h-8 w-8 place-items-center rounded-lg bg-[linear-gradient(135deg,var(--color-cyan),var(--color-violet))] font-display text-sm font-bold text-[#04121a]">
                  {profile.name.replace(/[^A-Za-z]/g, '').slice(0, 1).toUpperCase()}
                </div>
                <div className="max-w-[160px] truncate font-display text-[13px] font-medium text-white" title={profile.name}>{profile.name}</div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Left rail (desktop) */}
      <nav aria-label="Main" className="fixed bottom-0 left-0 top-0 z-40 hidden w-[84px] flex-col items-center gap-2 border-r border-white/[0.06] bg-[rgba(4,6,13,0.6)] pt-24 backdrop-blur-xl lg:flex">
        {items.map((it) => (
          <RailButton key={it.id} label={it.label} active={active === it.id} onClick={() => go({ name: it.id })}>
            <it.icon size={20} />
          </RailButton>
        ))}
        <div className="mt-auto mb-6 flex flex-col items-center gap-2">
          <RailButton label="Settings" onClick={openSettings}><Settings2 size={20} /></RailButton>
          <RailButton label="Exit" onClick={requestExit}><LogOut size={20} /></RailButton>
        </div>
      </nav>

      <div className="mx-auto max-w-[1680px] px-4 sm:px-6 lg:pl-[108px]">
        {aside ? (
          <div className="grid grid-cols-1 gap-6 py-6 xl:grid-cols-[minmax(0,1fr)_360px] xl:py-8">
            <div className="min-w-0">{children}</div>
            <aside className="min-w-0">{aside}</aside>
          </div>
        ) : (
          <div className="py-6 xl:py-8">{children}</div>
        )}
      </div>

      {/* Bottom nav (mobile/tablet) */}
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.08] bg-[rgba(4,6,13,0.85)] px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-2 backdrop-blur-xl lg:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-4">
          {items.map((it) => (
            <button key={it.id} onClick={() => { sound.play('click'); go({ name: it.id }) }} aria-current={active === it.id ? 'page' : undefined}
              className={`flex flex-col items-center gap-1 rounded-xl py-2 text-[10px] font-medium uppercase tracking-[0.12em] transition ${active === it.id ? 'text-white' : 'text-steel'}`}>
              <it.icon size={20} className={active === it.id ? 'text-cyan drop-shadow-[0_0_8px_var(--color-cyan)]' : ''} />
              {it.label}
            </button>
          ))}
          <button onClick={() => { sound.play('click'); requestExit() }} className="flex flex-col items-center gap-1 rounded-xl py-2 text-[10px] font-medium uppercase tracking-[0.12em] text-steel">
            <LogOut size={20} /> Exit
          </button>
        </div>
      </nav>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="leading-none">
      <div className="font-mono text-[9px] uppercase tracking-[0.25em] text-steel">{label}</div>
      <div className="mt-1 font-display text-[15px] font-semibold tabular-nums text-white">{value}</div>
    </div>
  )
}

function RailButton({ label, active, onClick, children }: { label: string; active?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      onClick={() => { sound.play('click'); onClick() }}
      aria-label={label}
      aria-current={active ? 'page' : undefined}
      className={`group relative grid h-12 w-12 place-items-center rounded-2xl transition-all duration-300 ${active ? 'bg-cyan/10 text-white shadow-[inset_0_0_0_1px_rgba(69,227,255,0.45),0_0_30px_-8px_var(--color-cyan)]' : 'text-steel hover:bg-white/5 hover:text-white'}`}
    >
      {active && <span className="absolute -left-[18px] top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r bg-cyan shadow-[0_0_12px_var(--color-cyan)]" />}
      {children}
      <span className="pointer-events-none absolute left-[60px] whitespace-nowrap rounded-lg border border-white/10 bg-[#0a0f1c] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-white opacity-0 shadow-xl transition group-hover:opacity-100 group-focus-visible:opacity-100">{label}</span>
    </button>
  )
}
