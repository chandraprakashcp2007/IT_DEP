import type { LevelBody } from '../types'

export interface Reporter {
  /** A correct answer / solved step. firstTry=false gives reduced (never negative) points. */
  correct: (opts?: { firstTry?: boolean; points?: number; note?: string }) => void
  /** A friendly explanation for an incorrect attempt. Never deducts points. */
  wrong: (explanation: string) => void
  progress: (done: number, total: number) => void
  complete: () => void
}

export type BodyOf<K extends LevelBody['kind']> = Extract<LevelBody, { kind: K }>
export interface LevelProps<K extends LevelBody['kind']> { body: BodyOf<K>; report: Reporter; accent: string }
