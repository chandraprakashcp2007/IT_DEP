import { createContext, useContext } from 'react'
import type { WorldId } from './games/types'

export type Screen =
  | { name: 'intro' }
  | { name: 'entry' }
  | { name: 'welcome'; returning: boolean }
  | { name: 'dashboard'; section?: 'worlds' }
  | { name: 'world'; id: WorldId; level?: number }
  | { name: 'achievements' }
  | { name: 'certificate' }
  | { name: 'farewell' }
  | { name: 'goodbye'; name2: string }

export interface Nav { go: (s: Screen) => void; screen: Screen; openSettings: () => void; requestExit: () => void }
export const NavCtx = createContext<Nav | null>(null)
export function useNav(): Nav {
  const n = useContext(NavCtx)
  if (!n) throw new Error('useNav outside provider')
  return n
}
