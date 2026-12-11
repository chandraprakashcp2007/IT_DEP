import { useId } from 'react'
import { Brain, Code2, Cpu, Globe2, ShieldHalf } from 'lucide-react'
import type { WorldId } from '../games/types'

export const WORLD_ICON: Record<WorldId, typeof Brain> = { cyber: ShieldHalf, code: Code2, circuit: Cpu, brain: Brain, explorer: Globe2 }

/** Each world has its own individually composed, animated environment. */
export function WorldArt({ id, className = '', intensity = 1 }: { id: WorldId; className?: string; intensity?: number }) {
  const uid = useId().replace(/:/g, '')
  const Comp = { cyber: Cyber, code: Code, circuit: Circuit, brain: BrainArena, explorer: City }[id]
  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`} aria-hidden style={{ opacity: intensity }}>
      <Comp u={uid} />
    </div>
  )
}

const svgCls = 'absolute inset-0 h-full w-full'
const spin = (dur: number, rev = false): React.CSSProperties => ({ transformBox: 'fill-box', transformOrigin: 'center', animation: `${rev ? 'spin-rev' : 'spin-slow'} ${dur}s linear infinite` })

/* ---------------- WORLD 01 · CYBER SHIELD: security operations centre ---------------- */
function Cyber({ u }: { u: string }) {
  return (
    <svg className={svgCls} viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id={`${u}bg`} cx="50%" cy="45%" r="75%"><stop offset="0" stopColor="#0d3a66" /><stop offset=".45" stopColor="#061a33" /><stop offset="1" stopColor="#020611" /></radialGradient>
        <linearGradient id={`${u}sh`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b4f4ff" /><stop offset="1" stopColor="#1e7bff" /></linearGradient>
        <radialGradient id={`${u}core`} cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#45e3ff" stopOpacity=".55" /><stop offset="1" stopColor="#45e3ff" stopOpacity="0" /></radialGradient>
        <linearGradient id={`${u}sweep`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#45e3ff" stopOpacity="0" /><stop offset="1" stopColor="#45e3ff" stopOpacity=".55" /></linearGradient>
        <linearGradient id={`${u}floor`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#45e3ff" stopOpacity=".25" /><stop offset="1" stopColor="#45e3ff" stopOpacity="0" /></linearGradient>
      </defs>
      <rect width="400" height="300" fill={`url(#${u}bg)`} />
      {/* perspective floor */}
      <g stroke={`url(#${u}floor)`} strokeWidth=".6" opacity=".8">
        {Array.from({ length: 13 }, (_, i) => <line key={i} x1={200} y1={205} x2={-200 + i * 66} y2={300} />)}
        {[212, 222, 236, 256, 284].map((y) => <line key={y} x1="0" y1={y} x2="400" y2={y} />)}
      </g>
      {/* server racks */}
      {[[18, 60], [62, 74], [318, 74], [358, 60]].map(([x, y], r) => (
        <g key={r}>
          <rect x={x} y={y} width="30" height={205 - y} rx="2" fill="#071426" stroke="#1b3f66" strokeWidth=".8" />
          {Array.from({ length: Math.floor((205 - y) / 9) }, (_, i) => (
            <g key={i}>
              <rect x={x + 3} y={y + 4 + i * 9} width="24" height="6" rx="1" fill="#0a1d36" />
              <circle cx={x + 7} cy={y + 7 + i * 9} r="1.1" fill={i % 4 === 0 ? '#f1c776' : '#45e3ff'} style={{ animation: `pulse-soft ${1.2 + ((i * 7 + r) % 5) * 0.35}s ease-in-out infinite` }} />
              <rect x={x + 11} y={y + 6.4 + i * 9} width={8 + ((i + r) % 3) * 4} height="1.2" fill="#45e3ff" opacity=".35" />
            </g>
          ))}
        </g>
      ))}
      {/* radar */}
      <g transform="translate(200 128)">
        <circle r="92" fill={`url(#${u}core)`} opacity=".5" />
        {[34, 58, 82].map((r) => <circle key={r} r={r} fill="none" stroke="#45e3ff" strokeOpacity=".22" strokeWidth=".7" />)}
        <line x1="-92" y1="0" x2="92" y2="0" stroke="#45e3ff" strokeOpacity=".15" />
        <line x1="0" y1="-92" x2="0" y2="92" stroke="#45e3ff" strokeOpacity=".15" />
        <g style={spin(5)}><path d="M0 0 L82 0 A82 82 0 0 0 58 -58 Z" fill={`url(#${u}sweep)`} /></g>
        {[[40, -30], [-55, 22], [20, 60], [-30, -60]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="2.4" fill={i === 1 ? '#ff5d73' : '#45e3ff'} style={{ animation: `pulse-soft ${1.6 + i * 0.4}s ease-in-out infinite` }} />
        ))}
        {/* shield */}
        <g className="anim-float">
          <g style={spin(30)}>
            <polygon points="0,-54 47,-27 47,27 0,54 -47,27 -47,-27" fill="none" stroke={`url(#${u}sh)`} strokeWidth="1.4" strokeDasharray="6 4" />
          </g>
          <path d="M0 -36 L28 -25 V2 C28 20 15 31 0 38 C-15 31 -28 20 -28 2 V-25 Z" fill="#0a2a4d" fillOpacity=".85" stroke={`url(#${u}sh)`} strokeWidth="2" />
          <rect x="-9" y="-4" width="18" height="15" rx="2.5" fill="#b4f4ff" />
          <path d="M-5.5 -4 V-9 a5.5 5.5 0 0 1 11 0 V-4" fill="none" stroke="#b4f4ff" strokeWidth="2.4" />
          <circle cx="0" cy="3" r="2" fill="#0a2a4d" />
        </g>
      </g>
      {/* network links */}
      <g stroke="#45e3ff" strokeWidth=".7" fill="none" opacity=".5">
        <path d="M48 70 C120 40 150 60 200 74" className="anim-dash" />
        <path d="M352 70 C290 40 250 60 200 74" className="anim-dash" />
        <path d="M77 120 C120 150 140 150 160 140" className="anim-dash" />
      </g>
    </svg>
  )
}

/* ---------------- WORLD 02 · CODE QUEST: holographic programming lab ---------------- */
function Code({ u }: { u: string }) {
  const lines = [[18, 40, '#a48bff'], [24, 70, '#45e3ff'], [24, 52, '#e6e9ff'], [30, 36, '#f1c776'], [30, 58, '#a48bff'], [24, 30, '#45e3ff'], [18, 46, '#e6e9ff']] as const
  const panel = (x: number, y: number, w: number, h: number, delay: number, scale = 1) => (
    <g transform={`translate(${x} ${y}) scale(${scale})`} style={{ animation: `float-y ${6 + delay}s ease-in-out ${delay}s infinite` }}>
      <rect width={w} height={h} rx="5" fill="#120d2b" fillOpacity=".82" stroke="#a48bff" strokeOpacity=".45" />
      <rect width={w} height="10" rx="5" fill="#a48bff" fillOpacity=".18" />
      {[6, 12, 18].map((cx, i) => <circle key={i} cx={cx} cy="5" r="1.6" fill={['#ff5d73', '#f1c776', '#3df5c0'][i]} opacity=".8" />)}
      {lines.slice(0, Math.floor((h - 16) / 9)).map(([ix, len, c], i) => <rect key={i} x={ix / 2 + 4} y={16 + i * 9} width={Math.min(len, w - 20)} height="3" rx="1.5" fill={c} opacity=".75" />)}
    </g>
  )
  return (
    <svg className={svgCls} viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id={`${u}bg`} cx="50%" cy="40%" r="80%"><stop offset="0" stopColor="#2a1660" /><stop offset=".5" stopColor="#0f0a2a" /><stop offset="1" stopColor="#04030d" /></radialGradient>
        <linearGradient id={`${u}mon`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4d7cff" stopOpacity=".35" /><stop offset="1" stopColor="#a48bff" stopOpacity=".12" /></linearGradient>
        <linearGradient id={`${u}fall`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a48bff" stopOpacity="0" /><stop offset="1" stopColor="#a48bff" stopOpacity=".7" /></linearGradient>
      </defs>
      <rect width="400" height="300" fill={`url(#${u}bg)`} />
      {/* code rain */}
      {Array.from({ length: 22 }, (_, i) => (
        <g key={i} style={{ animation: `scan-y ${5 + (i % 5)}s linear ${-(i * 0.7)}s infinite` }}>
          <rect x={i * 18.5 + 4} y="0" width="1.4" height={40 + (i % 4) * 16} fill={`url(#${u}fall)`} opacity=".55" />
        </g>
      ))}
      {/* central holo monitor */}
      <g transform="translate(120 70)">
        <rect width="160" height="104" rx="8" fill={`url(#${u}mon)`} stroke="#c9b9ff" strokeOpacity=".55" />
        <text x="80" y="66" textAnchor="middle" fontFamily="JetBrains Mono Variable, monospace" fontSize="38" fontWeight="700" fill="#e6e0ff" opacity=".92">{'</>'}</text>
        <rect x="104" y="76" width="9" height="3" fill="#45e3ff" className="anim-blink" />
        <rect x="0" y="0" width="160" height="104" rx="8" fill="none" stroke="#a48bff" strokeWidth="2" opacity=".25" style={{ filter: 'blur(3px)' }} />
        <path d="M60 104 L50 130 H110 L100 104" fill="#a48bff" opacity=".08" />
      </g>
      {panel(22, 40, 84, 70, 0)}
      {panel(294, 52, 88, 80, 1.2)}
      {panel(40, 168, 92, 62, 0.6, 0.95)}
      {panel(278, 178, 96, 56, 1.8, 0.95)}
      {/* desk glow */}
      <ellipse cx="200" cy="268" rx="170" ry="14" fill="#a48bff" opacity=".18" />
      <g fontFamily="JetBrains Mono Variable, monospace" fontSize="7" fill="#c9b9ff" opacity=".55">
        {['if', 'for', '{ }', '01', 'def', '=>', 'int', '++'].map((t, i) => (
          <text key={i} x={30 + i * 46} y={250 - (i % 3) * 14} style={{ animation: `float-y ${4 + i % 3}s ease-in-out ${i * 0.3}s infinite` }}>{t}</text>
        ))}
      </g>
    </svg>
  )
}

/* ---------------- WORLD 03 · CIRCUIT MASTERS: electronics lab ---------------- */
function Circuit({ u }: { u: string }) {
  const traces = [
    'M0 60 H70 L90 80 H160', 'M0 110 H50 L70 130 H150', 'M400 70 H320 L300 90 H240', 'M400 150 H330 L310 130 H250',
    'M200 0 V40 L180 60 V86', 'M220 300 V250 L240 230 V196', 'M0 220 H90 L110 200 H160', 'M400 230 H300 L280 210 H240',
  ]
  return (
    <svg className={svgCls} viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id={`${u}bg`} cx="50%" cy="50%" r="80%"><stop offset="0" stopColor="#1a2a2a" /><stop offset=".5" stopColor="#0a1416" /><stop offset="1" stopColor="#030607" /></radialGradient>
        <radialGradient id={`${u}chip`} cx="50%" cy="50%" r="60%"><stop offset="0" stopColor="#ffb547" stopOpacity=".5" /><stop offset="1" stopColor="#ffb547" stopOpacity="0" /></radialGradient>
        <pattern id={`${u}dots`} width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".6" fill="#45e3ff" opacity=".18" /></pattern>
      </defs>
      <rect width="400" height="300" fill={`url(#${u}bg)`} />
      <rect width="400" height="300" fill={`url(#${u}dots)`} />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {traces.map((d, i) => <path key={i} d={d} stroke="#2c4a47" strokeWidth="3" />)}
        {traces.map((d, i) => <path key={`g${i}`} d={d} stroke={i % 3 === 0 ? '#45e3ff' : '#ffb547'} strokeWidth="1.4" strokeDasharray="10 30" style={{ animation: `dash ${3 + (i % 4)}s linear ${-i * 0.4}s infinite`, filter: 'drop-shadow(0 0 3px currentColor)' }} />)}
        {traces.map((d, i) => { const m = /([\d.]+) ([\d.]+)$/.exec(d.replace(/[A-Z]/g, ' ').trim()); return m ? <circle key={`p${i}`} cx={m[1]} cy={m[2]} r="3" fill="#0b1416" stroke="#ffb547" strokeWidth="1.2" /> : null })}
      </g>
      {/* central processor */}
      <g transform="translate(200 142)">
        <circle r="80" fill={`url(#${u}chip)`} className="anim-pulse" />
        {Array.from({ length: 8 }, (_, i) => (
          <g key={i}>
            <rect x={-36 + i * 9.5} y="-50" width="3" height="10" fill="#c9a15a" />
            <rect x={-36 + i * 9.5} y="40" width="3" height="10" fill="#c9a15a" />
            <rect x="-50" y={-36 + i * 9.5} width="10" height="3" fill="#c9a15a" />
            <rect x="40" y={-36 + i * 9.5} width="10" height="3" fill="#c9a15a" />
          </g>
        ))}
        <rect x="-40" y="-40" width="80" height="80" rx="6" fill="#111a1c" stroke="#ffb547" strokeOpacity=".7" />
        <rect x="-26" y="-26" width="52" height="52" rx="3" fill="#0b1214" stroke="#45e3ff" strokeOpacity=".5" />
        <text y="5" textAnchor="middle" fontFamily="JetBrains Mono Variable, monospace" fontSize="10" fill="#ffd391" letterSpacing="2">KIOT</text>
      </g>
      {/* components */}
      <g transform="translate(60 168)"><rect width="30" height="10" rx="5" fill="#d9c7a0" /><rect x="7" width="3" height="10" fill="#8b3a2b" /><rect x="14" width="3" height="10" fill="#1d1d1d" /><rect x="21" width="3" height="10" fill="#c9a15a" /></g>
      <g transform="translate(320 186)"><rect width="18" height="26" rx="3" fill="#1d3b5c" stroke="#7fb2e0" strokeWidth=".6" /><rect width="5" height="26" rx="2" fill="#9cc2e6" opacity=".5" /></g>
      {[[96, 36, '#ff5d73'], [312, 40, '#3df5c0'], [348, 118, '#ffb547']].map(([x, y, c], i) => (
        <g key={i}><circle cx={x} cy={y} r="5" fill={c as string} style={{ animation: `pulse-soft ${1 + i * 0.5}s ease-in-out infinite`, filter: `drop-shadow(0 0 6px ${c})` }} /></g>
      ))}
      {/* oscilloscope */}
      <g transform="translate(286 234)">
        <rect width="104" height="56" rx="6" fill="#071012" stroke="#45e3ff" strokeOpacity=".5" />
        <path d="M6 28 H98 M52 6 V50" stroke="#45e3ff" strokeOpacity=".15" />
        <path d="M6 28 Q16 6 26 28 T46 28 T66 28 T86 28 T106 28" fill="none" stroke="#3df5c0" strokeWidth="1.6" strokeDasharray="120" style={{ animation: 'dash 2.4s linear infinite', filter: 'drop-shadow(0 0 3px #3df5c0)' }} />
      </g>
    </svg>
  )
}

/* ---------------- WORLD 04 · TECH BRAIN ARENA: intelligence arena ---------------- */
function BrainArena({ u }: { u: string }) {
  const ico = [[0, -46], [40, -22], [40, 22], [0, 46], [-40, 22], [-40, -22]]
  return (
    <svg className={svgCls} viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id={`${u}bg`} cx="50%" cy="45%" r="75%"><stop offset="0" stopColor="#3b2a78" /><stop offset=".5" stopColor="#140f33" /><stop offset="1" stopColor="#05040e" /></radialGradient>
        <radialGradient id={`${u}halo`} cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#ffffff" stopOpacity=".5" /><stop offset=".4" stopColor="#c9b9ff" stopOpacity=".18" /><stop offset="1" stopColor="#8c72ff" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="400" height="300" fill={`url(#${u}bg)`} />
      {/* arena floor rings */}
      <g transform="translate(200 250)" fill="none" stroke="#c9b9ff">
        {[60, 110, 170, 240].map((r, i) => <ellipse key={r} rx={r} ry={r * 0.22} strokeOpacity={0.35 - i * 0.07} />)}
      </g>
      {/* light puzzle grid */}
      <g transform="translate(26 60)">
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} x={(i % 3) * 22} y={Math.floor(i / 3) * 22} width="18" height="18" rx="3" fill="#d7c8ff" fillOpacity=".08" stroke="#d7c8ff" strokeOpacity=".4" style={{ animation: `pulse-soft 2.7s ease-in-out ${(i * 0.37) % 2.7}s infinite` }} />
        ))}
      </g>
      <g transform="translate(308 70)" fontFamily="Space Grotesk Variable, sans-serif" fill="#e8e0ff">
        {['2', '4', '8', '16', '?'].map((n, i) => <text key={i} x={(i % 2) * 34} y={i * 26} fontSize={n === '?' ? 24 : 16} opacity={n === '?' ? 1 : 0.55} fill={n === '?' ? '#f1c776' : undefined} style={{ animation: `float-y ${4 + i}s ease-in-out ${i * 0.2}s infinite` }}>{n}</text>)}
      </g>
      {/* central hologram */}
      <g transform="translate(200 138)">
        <circle r="90" fill={`url(#${u}halo)`} />
        <g style={spin(40)}><circle r="74" fill="none" stroke="#c9b9ff" strokeOpacity=".4" strokeDasharray="2 6" /></g>
        <g style={spin(22, true)}>
          <ellipse rx="66" ry="20" fill="none" stroke="#8c72ff" strokeOpacity=".7" />
          <circle cx="66" cy="0" r="3" fill="#ffffff" />
        </g>
        <g style={spin(16)}>
          <polygon points={ico.map((p) => p.join(',')).join(' ')} fill="#8c72ff" fillOpacity=".12" stroke="#e9e2ff" strokeWidth="1.2" />
          {ico.map(([x, y], i) => <line key={i} x1="0" y1="0" x2={x} y2={y} stroke="#e9e2ff" strokeOpacity=".5" strokeWidth=".8" />)}
          <polygon points={ico.filter((_, i) => i % 2 === 0).map((p) => p.join(',')).join(' ')} fill="none" stroke="#ffffff" strokeOpacity=".8" />
          <polygon points={ico.filter((_, i) => i % 2 === 1).map((p) => p.join(',')).join(' ')} fill="none" stroke="#c9b9ff" strokeOpacity=".8" />
        </g>
        <circle r="7" fill="#ffffff" style={{ filter: 'drop-shadow(0 0 8px #c9b9ff)' }} />
      </g>
      {/* memory wall columns */}
      {[0, 1, 2, 3].map((i) => <rect key={i} x={i < 2 ? 10 + i * 10 : 372 + (i - 2) * 10} y="150" width="4" height="100" rx="2" fill="#d7c8ff" opacity=".25" style={{ animation: `pulse-soft ${2 + i * 0.5}s ease-in-out infinite` }} />)}
    </svg>
  )
}

/* ---------------- WORLD 05 · DIGITAL WORLD EXPLORER: smart city ---------------- */
function City({ u }: { u: string }) {
  const b = [[0, 170, 34], [30, 120, 28], [56, 150, 30], [84, 90, 26], [108, 135, 34], [140, 70, 30], [168, 112, 24], [190, 58, 26], [214, 100, 30], [242, 76, 28], [268, 128, 34], [300, 96, 26], [324, 150, 32], [354, 110, 26], [378, 160, 30]]
  const tops = b.map(([x, y, w]) => [x + w / 2, y])
  return (
    <svg className={svgCls} viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`${u}sky`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#040a1c" /><stop offset=".55" stopColor="#0d2350" /><stop offset=".85" stopColor="#3a3a52" /><stop offset="1" stopColor="#0a0d18" /></linearGradient>
        <radialGradient id={`${u}sun`} cx="50%" cy="82%" r="50%"><stop offset="0" stopColor="#f1c776" stopOpacity=".55" /><stop offset="1" stopColor="#f1c776" stopOpacity="0" /></radialGradient>
        <linearGradient id={`${u}bld`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#13213f" /><stop offset="1" stopColor="#070c18" /></linearGradient>
      </defs>
      <rect width="400" height="300" fill={`url(#${u}sky)`} />
      <rect width="400" height="300" fill={`url(#${u}sun)`} />
      {/* cloud */}
      <g transform="translate(286 40)" className="anim-float">
        <path d="M10 30 a14 14 0 0 1 4 -27 a20 20 0 0 1 36 -2 a14 14 0 0 1 14 29 Z" fill="#45a6ff" fillOpacity=".14" stroke="#8fd0ff" strokeOpacity=".7" />
        {[18, 32, 46].map((x, i) => <line key={x} x1={x} y1="30" x2={x} y2="44" stroke="#8fd0ff" strokeOpacity=".6" strokeDasharray="2 3" style={{ animation: `dash ${2 + i}s linear infinite` }} />)}
      </g>
      {/* buildings */}
      {b.map(([x, y, w], i) => (
        <g key={i}>
          <rect x={x} y={y} width={w} height={300 - y} fill={`url(#${u}bld)`} stroke="#45a6ff" strokeOpacity=".22" strokeWidth=".6" />
          {Array.from({ length: Math.floor((250 - y) / 10) }, (_, r) => Array.from({ length: Math.floor(w / 8) }, (_, c) => {
            const on = (i * 7 + r * 3 + c * 5) % 7 < 2
            return on ? <rect key={`${r}-${c}`} x={x + 3 + c * 8} y={y + 6 + r * 10} width="3.5" height="4" fill={(r + c) % 5 === 0 ? '#45e3ff' : '#f1c776'} opacity=".75" style={(r * c) % 4 === 1 ? { animation: `pulse-soft ${2 + (r % 3)}s ease-in-out infinite` } : undefined} /> : null
          }))}
          {i % 3 === 1 && <circle cx={x + w / 2} cy={y - 4} r="1.6" fill="#ff5d73" className="anim-pulse" />}
        </g>
      ))}
      {/* IoT network arcs */}
      <g fill="none" stroke="#f1c776" strokeWidth=".8" opacity=".7">
        {tops.slice(0, -2).map(([x, y], i) => i % 2 === 0 ? <path key={i} d={`M${x} ${y} Q${(x + tops[i + 2][0]) / 2} ${Math.min(y, tops[i + 2][1]) - 30} ${tops[i + 2][0]} ${tops[i + 2][1]}`} className="anim-dash" /> : null)}
      </g>
      {tops.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.8" fill="#ffe2a6" />)}
      {/* drone */}
      <g style={{ animation: 'float-y 4s ease-in-out infinite' }}>
        <g transform="translate(86 46)">
          <rect x="-8" y="-2" width="16" height="4" rx="2" fill="#cfe7ff" />
          <line x1="-14" y1="-4" x2="-4" y2="-4" stroke="#cfe7ff" /><line x1="4" y1="-4" x2="14" y2="-4" stroke="#cfe7ff" />
          <circle cx="0" cy="3" r="1.5" fill="#45e3ff" className="anim-blink" />
        </g>
      </g>
      {/* ground reflection */}
      <rect y="272" width="400" height="28" fill="#45a6ff" opacity=".06" />
    </svg>
  )
}
