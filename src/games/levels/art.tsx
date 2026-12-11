import type { ArtKey, Token } from '../types'

const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

/** Illustrations for electronics components, circuit symbols and robots (original vector art). */
export function Art({ k, className = 'h-28 w-28' }: { k: ArtKey; className?: string }) {
  switch (k) {
    case 'resistor':
      return (
        <svg viewBox="0 0 160 80" className={className} aria-hidden>
          <line x1="0" y1="40" x2="40" y2="40" stroke="#c9ced8" strokeWidth="4" />
          <line x1="120" y1="40" x2="160" y2="40" stroke="#c9ced8" strokeWidth="4" />
          <rect x="36" y="24" width="88" height="32" rx="16" fill="#e2cfa3" />
          <rect x="36" y="24" width="88" height="10" rx="5" fill="#fff" opacity=".25" />
          {[[54, '#8b3a2b'], [68, '#1d1d1d'], [82, '#e05a1c'], [104, '#c9a15a']].map(([x, c]) => <rect key={x as number} x={x as number} y="24" width="7" height="32" fill={c as string} />)}
        </svg>
      )
    case 'led':
      return (
        <svg viewBox="0 0 100 140" className={className} aria-hidden>
          <defs><radialGradient id="ledg" cx="40%" cy="35%" r="70%"><stop offset="0" stopColor="#ffd0d6" /><stop offset=".45" stopColor="#ff4060" /><stop offset="1" stopColor="#8a1023" /></radialGradient></defs>
          <circle cx="50" cy="42" r="40" fill="#ff4060" opacity=".25" />
          <line x1="40" y1="80" x2="40" y2="138" stroke="#c9ced8" strokeWidth="4" />
          <line x1="60" y1="80" x2="60" y2="118" stroke="#c9ced8" strokeWidth="4" />
          <path d="M28 82 V44 a22 22 0 0 1 44 0 V82 Z" fill="url(#ledg)" />
          <rect x="24" y="78" width="52" height="7" rx="2" fill="#d4364f" />
          <ellipse cx="42" cy="38" rx="6" ry="12" fill="#fff" opacity=".45" />
        </svg>
      )
    case 'capacitor':
      return (
        <svg viewBox="0 0 100 140" className={className} aria-hidden>
          <line x1="40" y1="100" x2="40" y2="138" stroke="#c9ced8" strokeWidth="4" />
          <line x1="60" y1="100" x2="60" y2="130" stroke="#c9ced8" strokeWidth="4" />
          <rect x="22" y="14" width="56" height="88" rx="10" fill="#2a5d9c" />
          <rect x="22" y="14" width="56" height="16" rx="8" fill="#9fb8d6" />
          <rect x="60" y="30" width="14" height="72" fill="#d6e2f0" opacity=".55" />
          <text x="67" y="72" fontSize="14" fontWeight="700" fill="#2a5d9c" textAnchor="middle">−</text>
          <rect x="26" y="34" width="6" height="60" rx="3" fill="#fff" opacity=".2" />
        </svg>
      )
    case 'battery':
      return (
        <svg viewBox="0 0 160 80" className={className} aria-hidden>
          <rect x="132" y="30" width="12" height="20" rx="3" fill="#b9bfca" />
          <rect x="16" y="16" width="118" height="48" rx="10" fill="#1d1f26" />
          <rect x="16" y="16" width="44" height="48" rx="10" fill="#d8b36a" />
          <rect x="50" y="16" width="14" height="48" fill="#d8b36a" />
          <rect x="16" y="18" width="118" height="10" rx="5" fill="#fff" opacity=".15" />
          <text x="112" y="48" fontSize="22" fontWeight="700" fill="#e8edf6" textAnchor="middle">+</text>
          <text x="34" y="48" fontSize="22" fontWeight="700" fill="#1d1f26" textAnchor="middle">−</text>
        </svg>
      )
    case 'switch':
      return (
        <svg viewBox="0 0 160 100" className={className} aria-hidden>
          <rect x="20" y="52" width="120" height="34" rx="8" fill="#22283a" stroke="#4a5574" />
          <circle cx="44" cy="69" r="6" fill="#c9ced8" />
          <circle cx="116" cy="69" r="6" fill="#c9ced8" />
          <line x1="44" y1="69" x2="108" y2="28" stroke="#e8edf6" strokeWidth="7" strokeLinecap="round" />
          <circle cx="108" cy="28" r="8" fill="#ff5d73" />
        </svg>
      )
    case 'bulb':
      return (
        <svg viewBox="0 0 100 140" className={className} aria-hidden>
          <circle cx="50" cy="50" r="34" fill="#f1c776" opacity=".3" />
          <path d="M50 12 a32 32 0 0 1 20 57 v14 h-40 v-14 a32 32 0 0 1 20 -57z" fill="#fff6dc" stroke="#d8b36a" strokeWidth="3" />
          <rect x="32" y="84" width="36" height="22" rx="4" fill="#9aa1ad" />
        </svg>
      )
    case 'diode':
      return <svg viewBox="0 0 160 80" className={className} aria-hidden><line x1="0" y1="40" x2="160" y2="40" stroke="#c9ced8" strokeWidth="4" /><rect x="50" y="28" width="60" height="24" rx="6" fill="#1d1d1d" /><rect x="94" y="28" width="8" height="24" fill="#d8dde6" /></svg>
    case 'sym-resistor':
      return <svg viewBox="0 0 160 60" className={className} aria-hidden><path d="M0 30 H40 L48 14 L60 46 L72 14 L84 46 L96 14 L108 46 L116 30 H160" {...stroke} /></svg>
    case 'sym-battery':
      return <svg viewBox="0 0 160 80" className={className} aria-hidden><path d="M0 40 H70 M90 40 H160 M70 14 V66 M90 26 V54" {...stroke} /><text x="58" y="16" fill="currentColor" fontSize="16">+</text></svg>
    case 'sym-led':
      return <svg viewBox="0 0 160 90" className={className} aria-hidden><path d="M0 50 H56 M104 50 H160 M56 26 V74 L100 50 Z M104 26 V74 M92 22 L108 6 M104 30 L120 14 M100 6 H108 V14 M112 14 H120 V22" {...stroke} /></svg>
    case 'sym-switch':
      return <svg viewBox="0 0 160 60" className={className} aria-hidden><path d="M0 44 H50 M110 44 H160 M54 44 L104 18" {...stroke} /><circle cx="52" cy="44" r="4" fill="currentColor" /><circle cx="108" cy="44" r="4" fill="currentColor" /></svg>
    case 'sym-capacitor':
      return <svg viewBox="0 0 160 70" className={className} aria-hidden><path d="M0 35 H72 M88 35 H160 M72 10 V60 M88 10 V60" {...stroke} /></svg>
    case 'sym-ground':
      return <svg viewBox="0 0 120 90" className={className} aria-hidden><path d="M60 0 V40 M28 40 H92 M40 56 H80 M52 72 H68" {...stroke} /></svg>
    case 'robot-arm':
      return <svg viewBox="0 0 100 100" className={className} aria-hidden><path d="M20 88 H60 M40 88 V74 M40 74 L30 46 L62 26 M62 26 L78 36 M78 36 L84 30 M78 36 L84 44" {...stroke} /><circle cx="30" cy="46" r="5" {...stroke} /><circle cx="62" cy="26" r="5" {...stroke} /></svg>
    case 'rover':
      return <svg viewBox="0 0 100 100" className={className} aria-hidden><path d="M18 60 H82 L74 44 H26 Z M50 44 V28 M42 28 H58 M70 44 L80 24" {...stroke} /><circle cx="26" cy="72" r="8" {...stroke} /><circle cx="50" cy="72" r="8" {...stroke} /><circle cx="74" cy="72" r="8" {...stroke} /></svg>
    case 'surgical':
      return <svg viewBox="0 0 100 100" className={className} aria-hidden><path d="M50 10 V30 M30 30 H70 M30 30 L22 60 M70 30 L78 60 M50 30 V62 M22 60 L26 72 M78 60 L74 72 M50 62 L46 74 M50 62 L54 74 M30 90 H70" {...stroke} /></svg>
    case 'drone':
      return <svg viewBox="0 0 100 100" className={className} aria-hidden><path d="M36 46 H64 V58 H36 Z M36 46 L22 34 M64 46 L78 34 M36 58 L22 70 M64 58 L78 70 M44 58 V72 H56 V58" {...stroke} /><ellipse cx="22" cy="32" rx="12" ry="3" {...stroke} /><ellipse cx="78" cy="32" rx="12" ry="3" {...stroke} /><ellipse cx="22" cy="72" rx="12" ry="3" {...stroke} /><ellipse cx="78" cy="72" rx="12" ry="3" {...stroke} /></svg>
    case 'vacuum':
      return <svg viewBox="0 0 100 100" className={className} aria-hidden><circle cx="50" cy="54" r="32" {...stroke} /><circle cx="50" cy="54" r="20" {...stroke} strokeOpacity=".5" /><circle cx="50" cy="34" r="4" fill="currentColor" /><path d="M22 72 L14 80 M78 72 L86 80" {...stroke} /></svg>
  }
}

const TOKEN_COLOR = { cyan: '#45e3ff', violet: '#a48bff', gold: '#f1c776', white: '#f4f6fb' }

export function TokenView({ t, size = 56 }: { t: Token; size?: number }) {
  const c = TOKEN_COLOR[t.color ?? 'white']
  const common = { fill: `${c}22`, stroke: c, strokeWidth: 3 }
  return (
    <svg viewBox="0 0 60 60" width={size} height={size} aria-hidden style={{ filter: `drop-shadow(0 0 8px ${c}66)` }}>
      {t.shape === 'circle' && <circle cx="30" cy="30" r="20" {...common} />}
      {t.shape === 'square' && <rect x="11" y="11" width="38" height="38" rx="5" {...common} />}
      {t.shape === 'triangle' && <polygon points="30,9 52,49 8,49" {...common} strokeLinejoin="round" />}
      {t.shape === 'hex' && <polygon points="30,8 49,19 49,41 30,52 11,41 11,19" {...common} />}
      {t.shape === 'diamond' && <polygon points="30,7 53,30 30,53 7,30" {...common} />}
      {t.shape === 'arrow' && (
        <g transform={`rotate(${t.rot ?? 0} 30 30)`}><path d="M30 8 L48 30 H37 V52 H23 V30 H12 Z" {...common} strokeLinejoin="round" /></g>
      )}
      {t.shape === 'dots' && Array.from({ length: t.count ?? 1 }, (_, i) => {
        const n = t.count ?? 1
        const cols = n <= 3 ? n : Math.ceil(n / 2)
        const row = n <= 3 ? 0 : Math.floor(i / cols)
        const col = n <= 3 ? i : i % cols
        const rows = n <= 3 ? 1 : 2
        return <circle key={i} cx={30 + (col - (cols - 1) / 2) * 14} cy={30 + (row - (rows - 1) / 2) * 16} r="5.5" fill={c} />
      })}
    </svg>
  )
}
