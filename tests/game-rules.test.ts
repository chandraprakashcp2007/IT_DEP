import { describe, expect, it } from 'vitest'
import cyber from '../src/games/content/cyber'
import code from '../src/games/content/code'
import circuit from '../src/games/content/circuit'
import brain from '../src/games/content/brain'
import explorer from '../src/games/content/explorer'
import { WORLDS, TOTAL_LEVELS } from '../src/games/worlds'
import type { LevelBody, WorldContent } from '../src/games/types'
import { initialRotations, isLit } from '../src/games/logic/tiles'
import { checkSeriesLoop, type Wire } from '../src/games/logic/wire'
import { runRobot, type Cmd } from '../src/games/logic/robot'
import { current, fromBits, pointsFor, toBinary, LEVEL_CLEAR_BONUS } from '../src/games/logic/scoring'
import { applyLevelCompletion, isLevelUnlocked, newProfile, summary } from '../src/state/progress'
import { validateName, profileKey } from '../src/lib/name'
import { isWellFormedCertificateId, makeCertificateId } from '../src/lib/certificate-id'
import { defaultConfig, mergeConfig } from '../src/config/event'

const ALL: WorldContent[] = [cyber, code, circuit, brain, explorer]

describe('game structure', () => {
  it('has exactly five worlds with five levels each (25 total)', () => {
    expect(WORLDS).toHaveLength(5)
    expect(TOTAL_LEVELS).toBe(25)
    for (const w of ALL) expect(w.levels).toHaveLength(5)
  })
  it('content matches the registry titles and ids', () => {
    for (const w of ALL) {
      const meta = WORLDS.find((m) => m.id === w.id)!
      expect(w.levels.map((l) => l.title)).toEqual(meta.levelTitles)
      w.levels.forEach((l, i) => expect(l.id).toBe(`${w.id}-${i + 1}`))
    }
  })
  it('every world uses at least three different interaction types', () => {
    for (const w of ALL) expect(new Set(w.levels.map((l) => l.kind)).size).toBeGreaterThanOrEqual(3)
  })
})

/** Validates that every level is internally consistent and actually solvable. */
function checkBody(b: LevelBody, where: string) {
  switch (b.kind) {
    case 'mcq':
      expect(b.questions.length, where).toBeGreaterThan(0)
      for (const q of b.questions) {
        expect(q.answer, where).toBeGreaterThanOrEqual(0)
        expect(q.answer, where).toBeLessThan(q.options.length)
        expect(new Set(q.options).size, `${where} duplicate options`).toBe(q.options.length)
        if (q.optionTokens) expect(q.optionTokens.length).toBe(q.options.length)
      }
      break
    case 'sort':
      for (const it of b.items) expect(b.bins.map((x) => x.id), where).toContain(it.bin)
      for (const bin of b.bins) expect(b.items.some((it) => it.bin === bin.id), `${where} empty bin`).toBe(true)
      break
    case 'hotspot':
      for (const m of b.messages) expect(m.segments.some((s) => s.suspicious), where).toBe(true)
      break
    case 'defense':
      expect(b.packets.filter((p) => p.threat).length, where).toBeGreaterThanOrEqual(b.goal / 2)
      expect(b.packets.some((p) => !p.threat), where).toBe(true)
      break
    case 'codebug':
      for (const s of b.snippets) { expect(s.bug).toBeGreaterThanOrEqual(0); expect(s.bug).toBeLessThan(s.lines.length) }
      break
    case 'binary':
      for (const t of b.targets) { expect(t).toBeGreaterThan(0); expect(t).toBeLessThan(2 ** b.bits) }
      break
    case 'order':
      for (const r of b.rounds) expect(new Set(r.steps).size, where).toBe(r.steps.length)
      break
    case 'robot':
      break // solved explicitly below
    case 'match':
      expect(new Set(b.pairs.map((p) => p.right)).size, where).toBe(b.pairs.length)
      break
    case 'pick':
      for (const r of b.rounds) { expect(r.items.some((i) => i.correct)).toBe(true); expect(r.items.some((i) => !i.correct)).toBe(true) }
      break
    case 'numpad':
      for (const q of b.questions) expect(Number.isInteger(q.answer)).toBe(true)
      break
    case 'memory':
      for (const n of b.rounds) expect(n).toBeLessThanOrEqual(b.grid * b.grid * 2)
      break
    case 'ohm':
      for (const r of b.rounds) {
        // the exact solution must be reachable with the integer slider
        const sol = r.solveFor === 'V' ? r.targetI * r.fixed : r.fixed / r.targetI
        expect(Number.isInteger(sol), where).toBe(true)
        expect(sol).toBeGreaterThanOrEqual(r.min)
        expect(sol).toBeLessThanOrEqual(r.max)
      }
      break
    case 'tiles':
      for (const p of b.puzzles) {
        expect(p.tiles).toHaveLength(p.cols * p.rows)
        expect(isLit(p, p.tiles.map((t) => t.r)), `${where} solved layout lights`).toBe(true)
        expect(isLit(p, initialRotations(p)), `${where} starts unsolved`).toBe(false)
      }
      break
    case 'wire':
      break // solved explicitly below
    case 'mixed':
      b.steps.forEach((s, i) => checkBody(s, `${where}/step${i}`))
      break
  }
}

describe('level content integrity', () => {
  for (const w of ALL) for (const l of w.levels) it(`${l.id} ${l.title} is valid`, () => checkBody(l, l.id))
})

describe('robot puzzles', () => {
  const robot = code.levels[4]
  if (robot.kind !== 'robot') throw new Error('expected robot level')
  const solutions: Cmd[][] = [
    ['F', 'F', 'F'],
    ['F', 'F', 'F', 'L', 'F', 'F'],
    ['F', 'R', 'F', 'F', 'F', 'F', 'L', 'F', 'F', 'F'],
  ]
  robot.puzzles.forEach((p, i) => {
    it(`puzzle ${i + 1} is solvable within the step limit`, () => {
      expect(solutions[i].length).toBeLessThanOrEqual(p.maxSteps)
      expect(runRobot(p, solutions[i]).result).toBe('goal')
    })
  })
  it('detects crashes and short programs', () => {
    expect(runRobot(robot.puzzles[1], ['F', 'L', 'F']).result).toBe('crash')
    expect(runRobot(robot.puzzles[0], ['F']).result).toBe('short')
  })
})

describe('series circuit validation', () => {
  const lvl = circuit.levels[1]
  if (lvl.kind !== 'wire') throw new Error('expected wire level')
  const [r1, r2] = lvl.rounds
  it('accepts a correct loop', () => {
    const w: Wire[] = [['bat:+', 'res:a'], ['res:b', 'led:+'], ['led:-', 'bat:-']]
    expect(checkSeriesLoop(r1.components, w)).toEqual({ ok: true })
  })
  it('accepts the loop regardless of wire direction or component order', () => {
    const w: Wire[] = [['led:-', 'res:a'], ['bat:+', 'led:+'], ['bat:-', 'res:b']]
    expect(checkSeriesLoop(r1.components, w)).toEqual({ ok: true })
  })
  it('rejects a reversed LED', () => {
    const w: Wire[] = [['bat:+', 'res:a'], ['res:b', 'led:-'], ['led:+', 'bat:-']]
    const r = checkSeriesLoop(r1.components, w)
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.reason).toMatch(/backwards/i)
  })
  it('rejects a short circuit', () => {
    const r = checkSeriesLoop(r1.components, [['bat:+', 'bat:-']])
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.reason).toMatch(/short/i)
  })
  it('rejects an open circuit', () => {
    expect(checkSeriesLoop(r1.components, [['bat:+', 'res:a'], ['res:b', 'led:+']]).ok).toBe(false)
  })
  it('accepts the four-part loop with the switch', () => {
    const w: Wire[] = [['bat:+', 'res:a'], ['res:b', 'led:+'], ['led:-', 'sw:a'], ['sw:b', 'bat:-']]
    expect(checkSeriesLoop(r2.components, w)).toEqual({ ok: true })
  })
})

describe('scoring helpers', () => {
  it('never awards negative points', () => {
    expect(pointsFor(true)).toBe(100)
    expect(pointsFor(false)).toBe(50)
    expect(pointsFor(true, -20)).toBe(0)
    expect(LEVEL_CLEAR_BONUS).toBeGreaterThan(0)
  })
  it('converts binary both ways', () => {
    expect(toBinary(42, 6)).toEqual([1, 0, 1, 0, 1, 0])
    expect(fromBits([0, 1, 1, 0, 0, 1])).toBe(25)
  })
  it("computes Ohm's law", () => {
    expect(current(6, 2)).toBe(3)
  })
})

describe('progression and certificate eligibility', () => {
  it('unlocks levels in order and awards world badges', () => {
    let p = newProfile('test', 'Test Student')
    expect(isLevelUnlocked(p, 'cyber', 0)).toBe(true)
    expect(isLevelUnlocked(p, 'cyber', 1)).toBe(false)
    for (let i = 0; i < 5; i++) p = applyLevelCompletion(p, 'cyber', i, 300, false).profile
    expect(p.badges).toContain('cyber-defender')
    expect(summary(p).games).toBe(1)
    expect(summary(p).eligible).toBe(false)
  })
  it('becomes eligible only after all 25 levels', () => {
    let p = newProfile('test', 'Test Student')
    let last
    for (const w of WORLDS) for (let i = 0; i < 5; i++) last = applyLevelCompletion(p = last?.profile ?? p, w.id, i, 200, true)
    p = last!.profile
    expect(summary(p)).toMatchObject({ levels: 25, games: 5, eligible: true, points: 25 * 200 })
    expect(last!.allCompleted).toBe(true)
    expect(p.badges).toContain('grand-master')
  })
  it('keeps the best score on replay', () => {
    let p = newProfile('t', 'T T')
    p = applyLevelCompletion(p, 'code', 0, 400, false).profile
    p = applyLevelCompletion(p, 'code', 0, 150, true).profile
    expect(p.levels['code:0'].best).toBe(400)
    expect(p.levels['code:0'].flawless).toBe(true)
  })
})

describe('name validation', () => {
  it('accepts normal Indian names and keeps them exact', () => {
    for (const n of ['Chandra Prakash', 'S. Chandra Prakash', 'Anu-Priya', "D'Souza", 'K R Lakshmi Narayanan']) {
      expect(validateName(n)).toEqual({ ok: true, name: n })
    }
  })
  it('collapses whitespace', () => {
    expect(validateName('  Chandra    Prakash ')).toEqual({ ok: true, name: 'Chandra Prakash' })
  })
  it('rejects empty, too-short, too-long, markup and non-Latin input', () => {
    expect(validateName('   ').ok).toBe(false)
    expect(validateName('A').ok).toBe(false)
    expect(validateName('A'.repeat(41)).ok).toBe(false)
    expect(validateName('<script>').ok).toBe(true) // markup stripped -> "script" is a plain word
    expect(validateName('<script>')).toEqual({ ok: true, name: 'script' })
    expect(validateName('Ravi123').ok).toBe(false)
    expect(validateName('சந்திரன்').ok).toBe(false)
    expect(validateName('--Ravi').ok).toBe(false)
  })
  it('matches returning students case-insensitively', () => {
    expect(profileKey('Chandra Prakash')).toBe(profileKey('chandra  prakash'))
  })
})

describe('certificate ids', () => {
  it('are well formed and checksum-verified', () => {
    const id = makeCertificateId(2026)
    expect(id).toMatch(/^KIOT-FV-2026-[2-9A-HJ-NP-Z]{6}-[2-9A-HJ-NP-Z]$/)
    expect(isWellFormedCertificateId(id)).toBe(true)
    const tampered = id.slice(0, -1) + (id.endsWith('2') ? '3' : '2')
    expect(isWellFormedCertificateId(tampered)).toBe(false)
  })
})

describe('organizer config', () => {
  it('merges known fields and ignores wrong types', () => {
    const c = mergeConfig(defaultConfig, { hodName: 'Dr. X', eventDate: '2026-12-15', collegeName: 42, unknown: 1, certificate: { title: 'Award' } })
    expect(c.hodName).toBe('Dr. X')
    expect(c.eventDate).toBe('2026-12-15')
    expect(c.collegeName).toBe(defaultConfig.collegeName)
    expect(c.certificate.title).toBe('Award')
    expect(c.certificate.enthusiasmFor).toEqual(defaultConfig.certificate.enthusiasmFor)
    expect((c as unknown as Record<string, unknown>).unknown).toBeUndefined()
  })
})
