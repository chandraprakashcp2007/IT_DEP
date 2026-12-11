export const POINTS_FIRST_TRY = 100
export const POINTS_RETRY = 50
export const LEVEL_CLEAR_BONUS = 50

export function pointsFor(firstTry: boolean, custom?: number): number {
  if (custom !== undefined) return Math.max(0, Math.round(custom))
  return firstTry ? POINTS_FIRST_TRY : POINTS_RETRY
}

export function toBinary(n: number, bits: number): number[] {
  return Array.from({ length: bits }, (_, i) => (n >> (bits - 1 - i)) & 1)
}
export function fromBits(bits: number[]): number {
  return bits.reduce((acc, b) => acc * 2 + b, 0)
}

/** Ohm's law: I = V / R */
export function current(v: number, r: number): number {
  return r === 0 ? Infinity : v / r
}

export function shuffle<T>(arr: readonly T[], rand: () => number = Math.random): T[] {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
