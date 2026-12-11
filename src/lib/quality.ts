export type Quality = 'high' | 'balanced' | 'low'

export function prefersReducedMotion(): boolean {
  return typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
}

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

/** Picks a sensible default quality tier for this device. Students/organizers can override it in Settings. */
export function detectQuality(): Quality {
  if (prefersReducedMotion() || !hasWebGL()) return 'low'
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  const cores = nav.hardwareConcurrency ?? 4
  const mem = nav.deviceMemory ?? 8
  const small = Math.min(window.innerWidth, window.innerHeight) < 600
  if (nav.connection?.saveData) return 'low'
  if (cores <= 2 || mem <= 2) return 'low'
  if (small || cores <= 4 || mem <= 4) return 'balanced'
  return 'high'
}
