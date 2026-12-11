import { useEffect, useMemo, useState } from 'react'
import type { LevelBody } from '../types'
import type { Reporter } from '../engine/types'
import { McqLevel, NumpadLevel, PickLevel } from './QuizLevels'
import { SortLevel } from './SortLevel'
import { HotspotLevel, DefenseLevel } from './CyberLevels'
import { CodeBugLevel, BinaryLevel, OrderLevel, RobotLevel } from './CodeLevels'
import { MatchLevel, OhmLevel, TilesLevel, WireLevel } from './CircuitLevels'
import { MemoryLevel } from './MemoryLevel'

export function LevelBodyView({ body, report, accent }: { body: LevelBody; report: Reporter; accent: string }) {
  switch (body.kind) {
    case 'mcq': return <McqLevel body={body} report={report} accent={accent} />
    case 'numpad': return <NumpadLevel body={body} report={report} accent={accent} />
    case 'pick': return <PickLevel body={body} report={report} accent={accent} />
    case 'sort': return <SortLevel body={body} report={report} accent={accent} />
    case 'hotspot': return <HotspotLevel body={body} report={report} accent={accent} />
    case 'defense': return <DefenseLevel body={body} report={report} accent={accent} />
    case 'codebug': return <CodeBugLevel body={body} report={report} accent={accent} />
    case 'binary': return <BinaryLevel body={body} report={report} accent={accent} />
    case 'order': return <OrderLevel body={body} report={report} accent={accent} />
    case 'robot': return <RobotLevel body={body} report={report} accent={accent} />
    case 'match': return <MatchLevel body={body} report={report} accent={accent} />
    case 'ohm': return <OhmLevel body={body} report={report} accent={accent} />
    case 'tiles': return <TilesLevel body={body} report={report} accent={accent} />
    case 'wire': return <WireLevel body={body} report={report} accent={accent} />
    case 'memory': return <MemoryLevel body={body} report={report} accent={accent} />
    case 'mixed': return <MixedLevel body={body} report={report} accent={accent} />
  }
}

const STEP_NAME: Record<string, string> = { mcq: 'Quick challenge', numpad: 'Number puzzle', memory: 'Memory test', sort: 'Sorting drill', pick: 'Scan challenge' }

/** Chains several level bodies into one mission, aggregating progress. */
function MixedLevel({ body, report, accent }: { body: Extract<LevelBody, { kind: 'mixed' }>; report: Reporter; accent: string }) {
  const [step, setStep] = useState(0)
  const n = body.steps.length
  useEffect(() => { report.progress(step, n) }, [step]) // eslint-disable-line react-hooks/exhaustive-deps
  const sub = useMemo<Reporter>(() => ({
    correct: report.correct,
    wrong: report.wrong,
    progress: (d, t) => report.progress(step + (t ? d / t : 0), n),
    complete: () => {
      if (step + 1 >= n) { report.progress(n, n); report.complete() }
      else setStep(step + 1)
    },
  }), [step, n, report])
  return (
    <div className="w-full">
      <div className="mb-6 flex items-center justify-center gap-2">
        {body.steps.map((s, i) => (
          <div key={i} className={`flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] transition ${i === step ? 'border-[var(--world)] bg-[var(--world)]/15 text-white' : i < step ? 'border-ok/40 text-ok' : 'border-white/10 text-steel'}`}>
            <span>{i + 1}</span><span className="hidden sm:inline">{STEP_NAME[s.kind] ?? 'Challenge'}</span>
          </div>
        ))}
      </div>
      <LevelBodyView key={step} body={body.steps[step]} report={sub} accent={accent} />
    </div>
  )
}
