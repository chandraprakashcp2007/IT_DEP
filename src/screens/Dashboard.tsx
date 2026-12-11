import { motion } from 'framer-motion'
import { ArrowRight, CheckCircle2, FileBadge2, Lock, Play } from 'lucide-react'
import { useConfig } from '../config/ConfigContext'
import { useProfile } from '../state/store'
import { useNav } from '../nav'
import { ALL_BADGES, isLevelUnlocked, levelKey, summary, worldProgress } from '../state/progress'
import { WORLDS } from '../games/worlds'
import type { WorldMeta } from '../games/types'
import { firstName } from '../lib/name'
import { Shell } from '../ui/Shell'
import { Button } from '../ui/Button'
import { Panel, Label, Divider } from '../ui/Panel'
import { ProgressRing, Meter } from '../ui/ProgressRing'
import { BadgeMedal } from '../ui/BadgeMedal'
import { WorldArt, WORLD_ICON } from '../worlds/WorldArt'
import { EASE, rise } from '../ui/motion'
import { sound } from '../lib/audio'

export function nextMission(profile: ReturnType<typeof useProfile>) {
  for (const w of WORLDS) for (let i = 0; i < 5; i++) {
    if (!profile.levels[levelKey(w.id, i)]?.completed) return { world: w, level: i }
  }
  return null
}

export default function Dashboard() {
  const profile = useProfile()
  const { go } = useNav()
  const s = summary(profile)
  const next = nextMission(profile)
  const returning = s.levels > 0

  return (
    <Shell active="dashboard" aside={<ProgressPanel />}>
      {/* HERO */}
      <section className="edge-glow relative overflow-hidden rounded-[30px] border border-white/[0.06] bg-[linear-gradient(120deg,rgba(8,14,32,0.85),rgba(6,9,20,0.55))]">
        <HeroUniverse />
        <div className="relative z-10 flex min-h-[420px] flex-col justify-end p-6 sm:p-10 lg:min-h-[480px] lg:max-w-[58%]">
          <motion.div initial="initial" animate="animate">
            <motion.div variants={rise} custom={0} className="hud-label">{returning ? 'Welcome back' : 'Welcome'}, explorer</motion.div>
            <motion.h1 variants={rise} custom={1} className="mt-3 break-words font-display text-[clamp(32px,4.6vw,64px)] font-semibold uppercase leading-[0.95] tracking-[-0.02em]">
              <span className="text-chrome">{returning ? 'Welcome back,' : 'Welcome,'}</span><br />
              <span className="text-ice">{firstName(profile.name)}.</span>
            </motion.h1>
            <motion.p variants={rise} custom={2} className="mt-4 max-w-md font-display text-lg font-light tracking-wide text-mist/85">
              {s.eligible ? 'You have mastered every world. Your certificate is ready.' : 'Your next adventure is waiting.'}
            </motion.p>
            <motion.div variants={rise} custom={3} className="mt-7 flex flex-wrap items-center gap-3">
              {s.eligible ? (
                <Button variant="gold" size="lg" icon={<FileBadge2 size={18} />} onClick={() => go({ name: 'certificate' })}>View my certificate</Button>
              ) : (
                <Button size="lg" icon={<Play size={16} fill="currentColor" />} onClick={() => next && go({ name: 'world', id: next.world.id, level: next.level })}>
                  Enter the experience
                </Button>
              )}
              {next && (
                <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-steel">
                  Next: <span className="text-ice">{next.world.title}</span> · L{String(next.level + 1).padStart(2, '0')} {next.world.levelTitles[next.level]}
                </div>
              )}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* WORLDS */}
      <section className="mt-10" aria-labelledby="worlds-title">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <Label>Select a world</Label>
            <h2 id="worlds-title" className="mt-2 font-display text-2xl font-semibold text-white sm:text-3xl">Five worlds. Twenty-five missions.</h2>
          </div>
          <div className="hidden font-mono text-[11px] uppercase tracking-[0.2em] text-steel sm:block">{s.games}/5 mastered</div>
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-6">
          {WORLDS.map((w, i) => <WorldCard key={w.id} world={w} i={i} />)}
        </div>
      </section>
    </Shell>
  )
}

const TITLE_STYLE: Record<string, string> = {
  cyber: 'font-display font-bold uppercase tracking-[0.14em]',
  code: 'font-mono font-semibold tracking-tight',
  circuit: 'font-display font-semibold uppercase tracking-[0.06em]',
  brain: 'font-display font-light uppercase tracking-[0.22em]',
  explorer: 'font-serif text-[1.18em] font-semibold italic tracking-[0.01em]',
}
const SPAN: Record<string, string> = { cyber: '2xl:col-span-3', code: '2xl:col-span-3', circuit: '2xl:col-span-2', brain: '2xl:col-span-2', explorer: '2xl:col-span-2 md:col-span-2' }

function WorldCard({ world, i }: { world: WorldMeta; i: number }) {
  const profile = useProfile()
  const { go } = useNav()
  const wp = worldProgress(profile, world.id)
  const nextLevel = Array.from({ length: 5 }, (_, k) => k).find((k) => !profile.levels[levelKey(world.id, k)]?.completed) ?? 0
  const Icon = WORLD_ICON[world.id]
  const title = world.id === 'code' ? 'code_quest()' : world.title
  const enter = () => go({ name: 'world', id: world.id })
  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.9, ease: EASE, delay: i * 0.08 }}
      className={`group relative isolate overflow-hidden rounded-[26px] border border-white/[0.08] bg-[#050812] ${SPAN[world.id]}`}
      style={{ ['--world' as string]: world.accent, boxShadow: `0 30px 80px -40px ${world.accent}55` }}
      onMouseEnter={() => sound.play('hover')}
    >
      <div className="relative h-56 overflow-hidden sm:h-64">
        <div className="absolute inset-0 transition-transform duration-[1400ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.06]">
          <WorldArt id={world.id} />
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_35%,rgba(5,8,18,0.95)_100%)]" />
        <div className="absolute left-5 top-5 flex items-center gap-2">
          <span className="rounded-full border border-white/15 bg-black/40 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.25em] text-white/85 backdrop-blur">World {String(world.index).padStart(2, '0')}</span>
          <span className="rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] backdrop-blur" style={{ color: world.accent, background: `${world.accent}14`, border: `1px solid ${world.accent}40` }}>{world.category}</span>
        </div>
        {wp.done && (
          <div className="absolute right-5 top-5 flex items-center gap-1.5 rounded-full bg-ok/15 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-ok backdrop-blur"><CheckCircle2 size={13} /> Mastered</div>
        )}
      </div>
      <div className="relative -mt-12 p-5 pt-0 sm:p-6 sm:pt-0">
        <div className="flex items-start gap-4">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border backdrop-blur" style={{ borderColor: `${world.accent}55`, background: `${world.accent}18` }}>
            <Icon size={22} style={{ color: world.accent }} />
          </div>
          <div className="min-w-0">
            <h3 className={`text-[22px] leading-tight text-white sm:text-2xl ${TITLE_STYLE[world.id]}`}>{title}</h3>
            <p className="mt-1 text-[13px] text-mist/60">{world.tagline}</p>
          </div>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-mist/75">{world.description}</p>
        {/* level pips */}
        <div className="mt-5 flex items-center gap-1.5" aria-label={`${wp.completed} of 5 levels completed`}>
          {world.levelTitles.map((t, k) => {
            const done = profile.levels[levelKey(world.id, k)]?.completed
            const open = isLevelUnlocked(profile, world.id, k)
            return (
              <div key={k} title={`Level ${k + 1}: ${t}`} className="h-1.5 flex-1 rounded-full transition-all"
                style={{ background: done ? world.accent : open ? `${world.accent}40` : 'rgba(255,255,255,0.07)', boxShadow: done ? `0 0 10px ${world.accent}` : undefined }} />
            )
          })}
        </div>
        <div className="mt-2 flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.18em] text-steel">
          <span>{wp.completed}/5 levels</span>
          <span className="tabular-nums">{wp.points.toLocaleString('en-IN')} pts</span>
        </div>
        <Button variant="world" className="mt-5 w-full" onClick={enter} iconRight={<ArrowRight size={16} />}>
          {wp.done ? 'Replay world' : wp.completed ? `Continue · Level ${nextLevel + 1}` : 'Start mission'}
        </Button>
      </div>
    </motion.article>
  )
}

/** Hero visual: the Futureverse map. Five world orbs orbiting the KIOT core. */
function HeroUniverse() {
  const profile = useProfile()
  const { go } = useNav()
  const cfg = useConfig()
  const pos = [
    { x: 78, y: 22 }, { x: 92, y: 50 }, { x: 80, y: 80 }, { x: 58, y: 86 }, { x: 60, y: 16 },
  ]
  return (
    <div className="absolute inset-0" aria-label="Futureverse map">
      <div className="absolute inset-0 bg-[radial-gradient(50%_70%_at_75%_50%,rgba(58,140,255,0.22),transparent_70%)]" />
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        <g fill="none" stroke="rgba(180,236,255,0.22)" strokeWidth=".15" vectorEffect="non-scaling-stroke">
          <ellipse cx="74" cy="50" rx="20" ry="36" />
          <ellipse cx="74" cy="50" rx="12" ry="22" strokeDasharray="1 1.5" />
          {pos.map((p, i) => <line key={i} x1="74" y1="50" x2={p.x} y2={p.y} strokeDasharray="0.6 0.8" />)}
        </g>
      </svg>
      {/* core */}
      <div className="absolute hidden -translate-x-1/2 -translate-y-1/2 sm:block" style={{ left: '74%', top: '50%' }}>
        <div className="relative grid h-36 w-36 place-items-center">
          <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(69,227,255,0.45),rgba(69,227,255,0.05)_55%,transparent_70%)] anim-pulse" />
          <div className="absolute inset-3 rounded-full border border-cyan/40 anim-spin-slow" style={{ borderStyle: 'dashed' }} />
          <div className="absolute inset-7 rounded-full border border-gold/40 anim-spin-rev" />
          <div className="relative grid h-16 w-16 place-items-center rounded-full titanium">
            <span className="font-display text-sm font-bold tracking-tight text-chrome">{cfg.collegeShort}</span>
          </div>
        </div>
      </div>
      {WORLDS.map((w, i) => {
        const wp = worldProgress(profile, w.id)
        const Icon = WORLD_ICON[w.id]
        return (
          <motion.button
            key={w.id}
            onClick={() => { sound.play('click'); go({ name: 'world', id: w.id }) }}
            className="group absolute z-10 hidden -translate-x-1/2 -translate-y-1/2 lg:block"
            style={{ left: `${pos[i].x}%`, top: `${pos[i].y}%` }}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1, y: [0, -6, 0] }}
            transition={{ opacity: { delay: 0.4 + i * 0.1 }, scale: { delay: 0.4 + i * 0.1, type: 'spring' }, y: { duration: 5 + i, repeat: Infinity, ease: 'easeInOut' } }}
            aria-label={`Open ${w.title}, ${wp.completed} of 5 levels completed`}
          >
            <ProgressRing value={wp.ratio} size={70} stroke={2.5} color={w.accent} delay={0.8 + i * 0.1}>
              <div className="grid h-[52px] w-[52px] place-items-center rounded-full border transition-all duration-300 group-hover:scale-110" style={{ borderColor: `${w.accent}60`, background: `radial-gradient(circle at 35% 30%, ${w.accent}55, #050812 75%)`, boxShadow: `0 0 30px -4px ${w.accent}` }}>
                <Icon size={20} style={{ color: '#fff' }} />
              </div>
            </ProgressRing>
            <div className="pointer-events-none absolute left-1/2 top-full mt-1 -translate-x-1/2 whitespace-nowrap font-mono text-[9.5px] uppercase tracking-[0.2em] text-white/70 transition group-hover:text-white">{w.title}</div>
          </motion.button>
        )
      })}
    </div>
  )
}

function ProgressPanel() {
  const profile = useProfile()
  const cfg = useConfig()
  const { go } = useNav()
  const s = summary(profile)
  return (
    <div className="space-y-5 xl:sticky xl:top-24">
      <Panel className="p-6">
        <div className="flex items-center gap-5">
          <ProgressRing value={s.ratio} size={104} stroke={5}>
            <div className="text-center leading-none">
              <div className="font-display text-2xl font-semibold tabular-nums text-white">{Math.round(s.ratio * 100)}<span className="text-sm text-steel">%</span></div>
              <div className="mt-1 font-mono text-[8.5px] uppercase tracking-[0.2em] text-steel">Complete</div>
            </div>
          </ProgressRing>
          <div className="min-w-0">
            <Label>Explorer</Label>
            <div className="mt-1 break-words font-display text-xl font-semibold leading-tight text-white">{profile.name}</div>
            <div className="mt-1 text-[12px] text-mist/60">{cfg.department.replace('Department of ', '')}</div>
          </div>
        </div>
        <Divider className="my-5" />
        <dl className="grid grid-cols-3 gap-3 text-center">
          {[
            ['Points', s.points.toLocaleString('en-IN')],
            ['Games', `${s.games}/5`],
            ['Levels', `${s.levels}/25`],
          ].map(([k, v]) => (
            <div key={k} className="rounded-xl border border-white/[0.07] bg-white/[0.02] py-3">
              <dt className="font-mono text-[9px] uppercase tracking-[0.22em] text-steel">{k}</dt>
              <dd className="mt-1.5 font-display text-lg font-semibold tabular-nums text-white">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-5 space-y-3">
          {WORLDS.map((w) => {
            const wp = worldProgress(profile, w.id)
            return (
              <div key={w.id}>
                <div className="mb-1.5 flex justify-between text-[12px]"><span className="text-mist/80">{w.title}</span><span className="font-mono text-steel">{wp.completed}/5</span></div>
                <Meter value={wp.ratio} color={w.accent} />
              </div>
            )
          })}
        </div>
      </Panel>

      <Panel className="p-6">
        <div className="flex items-center justify-between">
          <Label>Achievements</Label>
          <button onClick={() => go({ name: 'achievements' })} className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan hover:text-white">View all</button>
        </div>
        <div className="mt-4 grid grid-cols-4 gap-2">
          {ALL_BADGES.map((b) => <BadgeMedal key={b} id={b} earned={profile.badges.includes(b)} size={58} />)}
        </div>
        <div className="mt-3 font-mono text-[10px] uppercase tracking-[0.2em] text-steel">{profile.badges.length}/{ALL_BADGES.length} unlocked</div>
      </Panel>

      <Panel className="relative overflow-hidden p-6">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(216,179,106,0.25),transparent_70%)]" />
        <Label className="!text-gold/80">Certificate</Label>
        {s.eligible ? (
          <>
            <div className="mt-2 font-display text-lg font-semibold text-white">Unlocked. Your achievement awaits.</div>
            <Button variant="gold" className="mt-5 w-full" icon={<FileBadge2 size={16} />} onClick={() => go({ name: 'certificate' })}>View certificate</Button>
          </>
        ) : (
          <>
            <div className="mt-2 flex items-center gap-2 font-display text-lg font-semibold text-white"><Lock size={16} className="text-gold" /> Locked</div>
            <p className="mt-1 text-[13px] text-mist/65">Complete all 25 levels to unlock your personalised certificate.</p>
            <Meter value={s.ratio} color="#d8b36a" className="mt-4" />
            <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-steel">{25 - s.levels} levels to go</div>
          </>
        )}
      </Panel>
    </div>
  )
}
