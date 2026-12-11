import type { WireComponent } from '../types'

export type Wire = [string, string]
export type WireCheck = { ok: true } | { ok: false; reason: string }

/** terminal id format: `${componentId}:${terminalName}` */
export function terminalsOf(c: WireComponent): [string, string] {
  return [`${c.id}:${c.terminals[0]}`, `${c.id}:${c.terminals[1]}`]
}

/**
 * Validates a single series loop through every component, battery + back to battery −,
 * entering each LED through its + (anode) terminal.
 * Component terminal order: [0] is "+"/"a", [1] is "−"/"b".
 */
export function checkSeriesLoop(components: WireComponent[], wires: Wire[]): WireCheck {
  const byTerm = new Map<string, WireComponent>()
  components.forEach((c) => terminalsOf(c).forEach((t) => byTerm.set(t, c)))
  const adj = new Map<string, string[]>()
  for (const [a, b] of wires) {
    if (!byTerm.has(a) || !byTerm.has(b)) return { ok: false, reason: 'A wire is connected to an unknown terminal.' }
    adj.set(a, [...(adj.get(a) ?? []), b])
    adj.set(b, [...(adj.get(b) ?? []), a])
  }
  const battery = components.find((c) => c.kind === 'battery')
  if (!battery) return { ok: false, reason: 'No battery found.' }
  const [bPlus, bMinus] = terminalsOf(battery)
  const bp = adj.get(bPlus) ?? []
  if (bp.includes(bMinus)) return { ok: false, reason: 'Careful! Joining + directly to − is a short circuit. Current must flow through the components.' }
  for (const [t, list] of adj) {
    if (list.length > 1) return { ok: false, reason: 'Each terminal takes just one wire in this series circuit. Remove the extra wire.' }
    const c = byTerm.get(t)!
    const [x, y] = terminalsOf(c)
    if (list[0] === (t === x ? y : x)) return { ok: false, reason: `Both ends of the ${c.kind} are joined to each other, so current skips it.` }
  }
  for (const c of components) for (const t of terminalsOf(c)) {
    if (!adj.has(t)) return { ok: false, reason: `The ${c.kind} still has a free terminal. Every terminal needs one wire.` }
  }
  // Walk the loop from battery +
  const visited = new Set<string>()
  let at = bPlus
  for (let guard = 0; guard < components.length + 2; guard++) {
    const next = adj.get(at)![0]
    const comp = byTerm.get(next)!
    if (comp.id === battery.id) {
      if (next !== bMinus) return { ok: false, reason: 'The loop does not return to the battery − terminal.' }
      if (visited.size !== components.length - 1) return { ok: false, reason: 'Some parts form a separate loop. Join everything into one loop.' }
      return { ok: true }
    }
    if (visited.has(comp.id)) return { ok: false, reason: 'The circuit loops back on itself. Try again.' }
    visited.add(comp.id)
    const [first, second] = terminalsOf(comp)
    if (comp.kind === 'led' && next !== first)
      return { ok: false, reason: 'The LED is backwards! An LED only lets current flow from its + (long leg) to its − (short leg).' }
    at = next === first ? second : first
  }
  return { ok: false, reason: 'The circuit is not a complete loop yet.' }
}
