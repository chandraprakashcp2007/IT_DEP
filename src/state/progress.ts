import { EXTRA_BADGES, LEVELS_PER_WORLD, TOTAL_LEVELS, WORLDS } from '../games/worlds'
import type { WorldId } from '../games/types'
import type { Quality } from '../lib/quality'

export interface LevelRecord { completed: boolean; best: number; flawless: boolean; plays: number }
export interface CertificateRecord { id: string; issuedAt: string; name: string }
export interface Profile {
  key: string
  name: string
  createdAt: string
  levels: Record<string, LevelRecord>
  badges: string[]
  started: WorldId[]
  certificate: CertificateRecord | null
}
export interface Settings { muted: boolean; volume: number; ambient: boolean; quality: Quality; qualityAuto: boolean }
export interface Persisted { v: 1; profiles: Record<string, Profile>; activeKey: string | null; settings: Settings }

export const levelKey = (world: WorldId, index: number) => `${world}:${index}`

export function newProfile(key: string, name: string): Profile {
  return { key, name, createdAt: new Date().toISOString(), levels: {}, badges: [], started: [], certificate: null }
}

export function worldProgress(p: Profile, world: WorldId) {
  let completed = 0
  let points = 0
  for (let i = 0; i < LEVELS_PER_WORLD; i++) {
    const r = p.levels[levelKey(world, i)]
    if (r?.completed) completed++
    points += r?.best ?? 0
  }
  return { completed, points, done: completed === LEVELS_PER_WORLD, ratio: completed / LEVELS_PER_WORLD }
}

export function summary(p: Profile) {
  let levels = 0
  let points = 0
  let games = 0
  for (const w of WORLDS) {
    const wp = worldProgress(p, w.id)
    levels += wp.completed
    points += wp.points
    if (wp.done) games++
  }
  return { levels, points, games, ratio: levels / TOTAL_LEVELS, eligible: levels === TOTAL_LEVELS }
}

/** Levels unlock in order inside a world; every world is open from the start. */
export function isLevelUnlocked(p: Profile, world: WorldId, index: number): boolean {
  if (index === 0) return true
  return !!p.levels[levelKey(world, index - 1)]?.completed
}

export interface CompletionOutcome { profile: Profile; newBadges: string[]; worldCompleted: boolean; allCompleted: boolean; improved: boolean }

export function applyLevelCompletion(p: Profile, world: WorldId, index: number, score: number, flawless: boolean): CompletionOutcome {
  const k = levelKey(world, index)
  const prev = p.levels[k]
  const wasWorldDone = worldProgress(p, world).done
  const wasAllDone = summary(p).eligible
  const rec: LevelRecord = {
    completed: true,
    best: Math.max(prev?.best ?? 0, Math.max(0, Math.round(score))),
    flawless: (prev?.flawless ?? false) || flawless,
    plays: (prev?.plays ?? 0) + 1,
  }
  const next: Profile = { ...p, levels: { ...p.levels, [k]: rec }, started: p.started.includes(world) ? p.started : [...p.started, world] }
  const badges = new Set(next.badges)
  const before = new Set(p.badges)
  badges.add('first-mission')
  if (flawless) badges.add('flawless')
  const wm = WORLDS.find((w) => w.id === world)!
  const worldDone = worldProgress(next, world).done
  if (worldDone) badges.add(wm.badge.id)
  const all = summary(next).eligible
  if (all) badges.add('grand-master')
  next.badges = [...badges]
  return {
    profile: next,
    newBadges: next.badges.filter((b) => !before.has(b)),
    worldCompleted: worldDone && !wasWorldDone,
    allCompleted: all && !wasAllDone,
    improved: rec.best > (prev?.best ?? 0),
  }
}

export function badgeInfo(id: string) {
  const w = WORLDS.find((x) => x.badge.id === id)
  if (w) return { id, name: w.badge.name, line: w.badge.line, world: w }
  const e = EXTRA_BADGES.find((x) => x.id === id)
  return e ? { id, name: e.name, line: e.line, world: undefined } : undefined
}

export const ALL_BADGES = [...WORLDS.map((w) => w.badge.id), ...EXTRA_BADGES.map((b) => b.id)]
