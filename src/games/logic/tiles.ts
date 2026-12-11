import type { TilePuzzle, TileType } from '../types'

// Directions: 0 = N, 1 = E, 2 = S, 3 = W
const BASE: Record<TileType, number[]> = {
  straight: [0, 2], corner: [0, 1], tee: [0, 1, 2], cross: [0, 1, 2, 3], source: [0], sink: [0], empty: [],
}
const DX = [0, 1, 0, -1]
const DY = [-1, 0, 1, 0]

export function openings(t: TileType, rot: number): number[] {
  return BASE[t].map((d) => (d + rot) % 4)
}

export function isFixed(t: TileType): boolean {
  return t === 'source' || t === 'sink' || t === 'empty'
}

export function initialRotations(p: TilePuzzle): number[] {
  return p.tiles.map((tile) => (isFixed(tile.t) ? tile.r : (tile.r + tile.s) % 4))
}

/** Returns the set of tile indices that are electrically connected to a source. */
export function powered(p: TilePuzzle, rots: number[]): Set<number> {
  const on = new Set<number>()
  const queue: number[] = []
  p.tiles.forEach((tile, i) => { if (tile.t === 'source') { on.add(i); queue.push(i) } })
  while (queue.length) {
    const i = queue.shift()!
    const x = i % p.cols
    const y = Math.floor(i / p.cols)
    for (const d of openings(p.tiles[i].t, rots[i])) {
      const nx = x + DX[d]
      const ny = y + DY[d]
      if (nx < 0 || ny < 0 || nx >= p.cols || ny >= p.rows) continue
      const j = ny * p.cols + nx
      if (on.has(j)) continue
      if (openings(p.tiles[j].t, rots[j]).includes((d + 2) % 4)) { on.add(j); queue.push(j) }
    }
  }
  return on
}

export function isLit(p: TilePuzzle, rots: number[]): boolean {
  const on = powered(p, rots)
  return p.tiles.some((t, i) => t.t === 'sink' && on.has(i))
}
