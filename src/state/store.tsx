import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { readJSON, writeJSON } from '../lib/storage'
import { detectQuality, type Quality } from '../lib/quality'
import { profileKey } from '../lib/name'
import { sound } from '../lib/audio'
import { makeCertificateId } from '../lib/certificate-id'
import type { WorldId } from '../games/types'
import { applyLevelCompletion, newProfile, summary, type CompletionOutcome, type Persisted, type Profile, type Settings } from './progress'

const KEY = 'kiot-futureverse:v1'

function load(): Persisted {
  const base: Persisted = {
    v: 1, profiles: {}, activeKey: null,
    settings: { muted: false, volume: 0.7, ambient: true, quality: 'balanced', qualityAuto: true },
  }
  const saved = readJSON<Persisted | null>(KEY, null)
  const state = saved && saved.v === 1 ? { ...base, ...saved, settings: { ...base.settings, ...saved.settings } } : base
  if (state.settings.qualityAuto) state.settings.quality = detectQuality()
  return state
}

interface Store {
  profile: Profile | null
  settings: Settings
  storageOk: boolean
  signIn: (name: string) => { returning: boolean }
  signOut: () => void
  markStarted: (w: WorldId) => void
  completeLevel: (w: WorldId, index: number, score: number, flawless: boolean) => CompletionOutcome | null
  issueCertificate: () => Profile['certificate']
  resetProgress: () => void
  updateSettings: (patch: Partial<Settings>) => void
  setQuality: (q: Quality | 'auto') => void
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Persisted>(load)
  const [storageOk, setStorageOk] = useState(true)
  const stateRef = useRef(state)
  stateRef.current = state

  useEffect(() => {
    setStorageOk(writeJSON(KEY, state))
  }, [state])

  useEffect(() => {
    sound.setVolume(state.settings.volume)
    sound.setMuted(state.settings.muted)
    sound.ambientOn = state.settings.ambient
    document.documentElement.dataset.quality = state.settings.quality
  }, [state.settings])

  const profile = state.activeKey ? state.profiles[state.activeKey] ?? null : null

  const signIn = useCallback((name: string) => {
    const key = profileKey(name)
    const existing = stateRef.current.profiles[key]
    const returning = !!existing && Object.keys(existing.levels).length > 0
    setState((s) => {
      const p = s.profiles[key] ? { ...s.profiles[key], name } : newProfile(key, name)
      return { ...s, activeKey: key, profiles: { ...s.profiles, [key]: p } }
    })
    return { returning }
  }, [])

  const signOut = useCallback(() => setState((s) => ({ ...s, activeKey: null })), [])

  const markStarted = useCallback((w: WorldId) => {
    setState((s) => {
      const p = s.activeKey ? s.profiles[s.activeKey] : null
      if (!p || p.started.includes(w)) return s
      return { ...s, profiles: { ...s.profiles, [p.key]: { ...p, started: [...p.started, w] } } }
    })
  }, [])

  const completeLevel = useCallback((w: WorldId, index: number, score: number, flawless: boolean) => {
    const s = stateRef.current
    const p = s.activeKey ? s.profiles[s.activeKey] : null
    if (!p) return null
    const outcome = applyLevelCompletion(p, w, index, score, flawless)
    const next = { ...s, profiles: { ...s.profiles, [p.key]: outcome.profile } }
    stateRef.current = next
    setState(next)
    return outcome
  }, [])

  const issueCertificate = useCallback(() => {
    const s = stateRef.current
    const p = s.activeKey ? s.profiles[s.activeKey] : null
    if (!p || !summary(p).eligible) return null
    // Re-issue only if the name changed; the ID is stable for a profile.
    if (p.certificate && p.certificate.name === p.name) return p.certificate
    const cert = { id: makeCertificateId(new Date().getFullYear()), issuedAt: new Date().toISOString(), name: p.name }
    const next = { ...s, profiles: { ...s.profiles, [p.key]: { ...p, certificate: cert } } }
    stateRef.current = next
    setState(next)
    return cert
  }, [])

  const resetProgress = useCallback(() => {
    setState((s) => {
      const p = s.activeKey ? s.profiles[s.activeKey] : null
      if (!p) return s
      // The certificate is preserved: an earned award is never taken away.
      return { ...s, profiles: { ...s.profiles, [p.key]: { ...newProfile(p.key, p.name), certificate: p.certificate, badges: p.certificate ? p.badges : [] } } }
    })
  }, [])

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }))
  }, [])

  const setQuality = useCallback((q: Quality | 'auto') => {
    setState((s) => ({ ...s, settings: { ...s.settings, qualityAuto: q === 'auto', quality: q === 'auto' ? detectQuality() : q } }))
  }, [])

  const value = useMemo<Store>(() => ({
    profile, settings: state.settings, storageOk, signIn, signOut, markStarted, completeLevel, issueCertificate, resetProgress, updateSettings, setQuality,
  }), [profile, state.settings, storageOk, signIn, signOut, markStarted, completeLevel, issueCertificate, resetProgress, updateSettings, setQuality])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore(): Store {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore outside StoreProvider')
  return s
}

export function useProfile(): Profile {
  const { profile } = useStore()
  if (!profile) throw new Error('No active profile')
  return profile
}
