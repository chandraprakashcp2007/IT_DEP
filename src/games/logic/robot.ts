import type { RobotPuzzle } from '../types'

export type Cmd = 'F' | 'L' | 'R'
export interface RobotState { x: number; y: number; dir: number }
export interface RobotRun { states: RobotState[]; result: 'goal' | 'crash' | 'short'; crashAt?: number }

const DX = [0, 1, 0, -1]
const DY = [-1, 0, 1, 0]

export function runRobot(p: RobotPuzzle, cmds: Cmd[]): RobotRun {
  let s: RobotState = { ...p.start }
  const states: RobotState[] = [s]
  const wall = new Set(p.walls.map(([x, y]) => `${x},${y}`))
  for (let i = 0; i < cmds.length; i++) {
    const c = cmds[i]
    if (c === 'L') s = { ...s, dir: (s.dir + 3) % 4 }
    else if (c === 'R') s = { ...s, dir: (s.dir + 1) % 4 }
    else {
      const nx = s.x + DX[s.dir]
      const ny = s.y + DY[s.dir]
      if (nx < 0 || ny < 0 || nx >= p.size || ny >= p.size || wall.has(`${nx},${ny}`)) return { states, result: 'crash', crashAt: i }
      s = { ...s, x: nx, y: ny }
    }
    states.push(s)
    if (s.x === p.goal.x && s.y === p.goal.y) return { states, result: 'goal' }
  }
  return { states, result: 'short' }
}
