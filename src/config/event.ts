/**
 * EVENT CONFIGURATION
 * ------------------------------------------------------------------
 * Organizers edit `public/event-config.json` on the deployed site (no rebuild
 * required). Any field omitted there falls back to the defaults below.
 * There is intentionally NO in-app admin panel: configuration is controlled by
 * whoever can deploy files, so students never see administrative controls.
 */
export interface EventConfig {
  collegeName: string
  collegeShort: string
  location: string
  department: string
  eventName: string
  tagline: string
  hodName: string
  hodTitle: string
  /** ISO date (YYYY-MM-DD). null = use the date the certificate is generated. */
  eventDate: string | null
  /** Path to an AUTHENTIC institution logo supplied by KIOT (e.g. "/branding/kiot-logo.png"). null = typographic wordmark only. */
  logoUrl: string | null
  certificate: {
    title: string
    presentedLine: string
    completionLine: string
    enthusiasmFor: string[]
    congratulations: string
    /** Small print shown on the locally generated certificate. */
    disclaimer: string
  }
  media: {
    /** Optional cinematic intro video (e.g. generated with Higgsfield). Leave null to use the real-time 3D intro. */
    introVideo: { mp4?: string; webm?: string; poster?: string; mobileMp4?: string } | null
    /** Optional per-world ambient loop videos keyed by world id. */
    worldVideos: Partial<Record<string, { mp4?: string; webm?: string; poster?: string }>>
  }
  colors: { accent: string; accent2: string; gold: string }
}

export const defaultConfig: EventConfig = {
  collegeName: 'Knowledge Institute of Technology',
  collegeShort: 'KIOT',
  location: 'Salem',
  department: 'Department of Information Technology',
  eventName: 'KIOT Futureverse',
  tagline: 'Think. Explore. Play. Innovate.',
  hodName: 'Dr. Sachinanandam',
  hodTitle: 'HOD, Department of Information Technology',
  eventDate: null,
  logoUrl: null,
  certificate: {
    title: 'Certificate of Achievement',
    presentedLine: 'This certificate is proudly presented to',
    completionLine: 'for successfully completing the KIOT Futureverse Interactive Technology Gaming Experience',
    enthusiasmFor: ['Cybersecurity', 'Programming', 'Electronics', 'Logical Thinking', 'Emerging Technologies'],
    congratulations: 'Congratulations on completing all five games and twenty-five levels!',
    disclaimer: 'Participation certificate generated on the event device. Not server-verified.',
  },
  media: { introVideo: null, worldVideos: {} },
  colors: { accent: '#45e3ff', accent2: '#8c72ff', gold: '#d8b36a' },
}

function isObj(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

/** Deep-merge a partial (untrusted JSON) config over defaults, keeping only known keys with matching types. */
export function mergeConfig(base: EventConfig, patch: unknown): EventConfig {
  function merge(b: unknown, p: unknown): unknown {
    if (p === undefined) return b
    // nullable slots (eventDate, logoUrl, introVideo) accept null, strings or objects
    if (b === null) return p === null || typeof p === 'string' || isObj(p) ? p : b
    if (Array.isArray(b)) return Array.isArray(p) && p.every((x) => typeof x === 'string') ? p : b
    if (isObj(b)) {
      if (!isObj(p)) return b
      // an empty default map (worldVideos) is free-form
      if (Object.keys(b).length === 0) return { ...p }
      const out: Record<string, unknown> = { ...b }
      for (const k of Object.keys(b)) out[k] = merge(b[k], p[k])
      return out
    }
    if (p === null && (typeof b === 'string')) return b
    return typeof b === typeof p ? p : b
  }
  return merge(base, patch) as EventConfig
}

export async function loadConfig(): Promise<EventConfig> {
  try {
    const res = await fetch('/event-config.json', { cache: 'no-cache' })
    if (!res.ok) return defaultConfig
    const json: unknown = await res.json()
    return mergeConfig(defaultConfig, json)
  } catch {
    return defaultConfig
  }
}
