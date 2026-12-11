export type WorldId = 'cyber' | 'code' | 'circuit' | 'brain' | 'explorer'

export type ArtKey =
  | 'resistor' | 'capacitor' | 'led' | 'battery' | 'switch' | 'bulb' | 'diode'
  | 'sym-resistor' | 'sym-capacitor' | 'sym-led' | 'sym-battery' | 'sym-switch' | 'sym-ground'
  | 'robot-arm' | 'rover' | 'surgical' | 'drone' | 'vacuum'

export interface Token {
  shape: 'circle' | 'square' | 'triangle' | 'hex' | 'diamond' | 'arrow' | 'dots'
  color?: 'cyan' | 'violet' | 'gold' | 'white'
  rot?: number
  count?: number
}

export interface McqQuestion {
  prompt: string
  context?: string
  code?: string
  art?: ArtKey
  tokens?: Token[]
  options: string[]
  optionTokens?: Token[]
  answer: number
  why: string
}

export interface SortItem { id: string; label: string; sub?: string; bin: string; why: string }
export interface HotspotSegment { text: string; suspicious?: boolean; why?: string; block?: boolean }
export interface HotspotMessage { channel: 'email' | 'sms'; from: string; subject?: string; segments: HotspotSegment[] }
export interface CodeSnippet { title: string; lang: string; lines: string[]; bug: number; why: string; fix: string }
export interface OrderRound { prompt: string; steps: string[]; why: string }
export interface RobotPuzzle { size: number; start: { x: number; y: number; dir: number }; goal: { x: number; y: number }; walls: [number, number][]; maxSteps: number; hint: string }
export interface MatchPair { left: string; art?: ArtKey; right: string; why: string }
export interface PickRound { prompt: string; items: { label: string; correct: boolean; why: string }[] }
export interface NumQuestion { prompt: string; answer: number; why: string }
export interface OhmRound { solveFor: 'V' | 'R'; fixed: number; targetI: number; min: number; max: number; why: string }
export type TileType = 'straight' | 'corner' | 'tee' | 'cross' | 'source' | 'sink' | 'empty'
export interface TilePuzzle { cols: number; rows: number; tiles: { t: TileType; r: number; s: number }[] /* r = solved rotation, s = scramble turns */ }
export interface WireComponent { id: string; kind: 'battery' | 'led' | 'resistor' | 'switch'; x: number; y: number; terminals: [string, string] }
export interface WireRound { prompt: string; components: WireComponent[] }

interface LevelBase { id: string; title: string; brief: string; instructions: string }

export type LevelBody =
  | { kind: 'sort'; bins: { id: string; label: string; hint: string; tone: 'good' | 'bad' | 'neutral' }[]; items: SortItem[] }
  | { kind: 'hotspot'; messages: HotspotMessage[] }
  | { kind: 'mcq'; questions: McqQuestion[] }
  | { kind: 'defense'; goal: number; shields: number; packets: { label: string; threat: boolean; why: string }[] }
  | { kind: 'codebug'; snippets: CodeSnippet[] }
  | { kind: 'binary'; bits: number; targets: number[] }
  | { kind: 'order'; rounds: OrderRound[] }
  | { kind: 'robot'; puzzles: RobotPuzzle[] }
  | { kind: 'match'; prompt: string; pairs: MatchPair[] }
  | { kind: 'pick'; rounds: PickRound[] }
  | { kind: 'numpad'; questions: NumQuestion[] }
  | { kind: 'memory'; grid: number; rounds: number[] }
  | { kind: 'ohm'; rounds: OhmRound[] }
  | { kind: 'tiles'; puzzles: TilePuzzle[] }
  | { kind: 'wire'; rounds: WireRound[] }
  | { kind: 'mixed'; steps: LevelBody[] }

export type LevelDef = LevelBase & LevelBody

export interface WorldMeta {
  id: WorldId
  index: number
  title: string
  category: string
  tagline: string
  description: string
  accent: string
  accent2: string
  badge: { id: string; name: string; line: string }
  levelTitles: string[]
}

export interface WorldContent { id: WorldId; levels: LevelDef[] }
