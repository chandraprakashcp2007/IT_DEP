import { motion } from 'framer-motion'
import { CheckCircle2, Circle, Lock } from 'lucide-react'
import { useProfile } from '../state/store'
import { ALL_BADGES, badgeInfo, isLevelUnlocked, levelKey, summary } from '../state/progress'
import { WORLDS } from '../games/worlds'
import { Shell } from '../ui/Shell'
import { Panel, Label } from '../ui/Panel'
import { BadgeMedal } from '../ui/BadgeMedal'
import { ProgressRing } from '../ui/ProgressRing'
import { EASE } from '../ui/motion'

export default function Achievements() {
  const profile = useProfile()
  const s = summary(profile)
  return (
    <Shell active="achievements">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <Label>Hall of achievements</Label>
          <h1 className="mt-2 font-display text-[clamp(30px,4vw,52px)] font-semibold text-white">Your progress, {profile.name.split(' ')[0]}.</h1>
        </div>
        <div className="flex gap-3">
          {[['Points', s.points.toLocaleString('en-IN')], ['Levels', `${s.levels}/25`], ['Games', `${s.games}/5`], ['Badges', `${profile.badges.length}/${ALL_BADGES.length}`]].map(([k, v]) => (
            <div key={k} className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-center backdrop-blur">
              <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-steel">{k}</div>
              <div className="mt-1 font-display text-xl font-semibold tabular-nums text-white">{v}</div>
            </div>
          ))}
        </div>
      </div>

      <section className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {ALL_BADGES.map((id, i) => {
          const b = badgeInfo(id)!
          const earned = profile.badges.includes(id)
          return (
            <motion.div key={id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05, duration: 0.7, ease: EASE }}>
              <Panel className={`flex h-full flex-col items-center p-5 text-center ${earned ? '' : 'opacity-60'}`}>
                <BadgeMedal id={id} earned={earned} size={84} />
                <div className="mt-3 font-display text-[15px] font-semibold text-white">{b.name}</div>
                <div className="mt-1 text-[12px] leading-snug text-mist/60">{earned ? b.line : b.world ? `Complete all 5 levels of ${b.world.title}` : b.line}</div>
                <div className={`mt-3 font-mono text-[9.5px] uppercase tracking-[0.22em] ${earned ? 'text-ok' : 'text-steel'}`}>{earned ? 'Unlocked' : 'Locked'}</div>
              </Panel>
            </motion.div>
          )
        })}
      </section>

      <section className="mt-10">
        <Label>Mission log</Label>
        <div className="mt-4 grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
          {WORLDS.map((w) => (
            <Panel key={w.id} className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: w.accent }}>World {String(w.index).padStart(2, '0')}</div>
                  <div className="font-display text-lg font-semibold text-white">{w.title}</div>
                </div>
                <ProgressRing value={w.levelTitles.filter((_, i) => profile.levels[levelKey(w.id, i)]?.completed).length / 5} size={52} stroke={3} color={w.accent} />
              </div>
              <ul className="mt-4 space-y-2">
                {w.levelTitles.map((t, i) => {
                  const r = profile.levels[levelKey(w.id, i)]
                  const open = isLevelUnlocked(profile, w.id, i)
                  return (
                    <li key={t} className="flex items-center gap-3 text-sm">
                      {r?.completed ? <CheckCircle2 size={16} className="text-ok" /> : open ? <Circle size={16} className="text-steel" /> : <Lock size={14} className="text-white/25" />}
                      <span className={r?.completed ? 'text-white' : 'text-mist/60'}>{t}</span>
                      <span className="ml-auto font-mono text-[11px] tabular-nums text-steel">{r?.completed ? `${r.best} pts` : '—'}</span>
                    </li>
                  )
                })}
              </ul>
            </Panel>
          ))}
        </div>
      </section>
    </Shell>
  )
}
