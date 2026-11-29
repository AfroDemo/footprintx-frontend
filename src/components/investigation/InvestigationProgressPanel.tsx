import { useEffect, useState } from 'react'
import { Check, Clock3, Loader2, Radar, X } from 'lucide-react'
import type { InvestigationProgress } from '@/services/mockInvestigation'
import { INVESTIGATION_STAGES } from '@/services/mockInvestigation'
import { cn } from '@/utils/cn'
import { formatDuration } from '@/utils/format'

interface InvestigationProgressPanelProps {
  identifier: string
  progress: InvestigationProgress
  onCancel: () => void
}

export function InvestigationProgressPanel({
  identifier,
  progress,
  onCancel,
}: InvestigationProgressPanelProps) {
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    const started = Date.now()
    const timer = window.setInterval(() => setElapsed(Date.now() - started), 100)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <div className="panel relative overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 overflow-hidden" aria-hidden>
        <div className="animate-scan h-16 w-full bg-gradient-to-b from-transparent via-accent/[0.06] to-transparent" />
      </div>

      <div className="relative border-b border-line-soft px-6 py-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg border border-accent/25 bg-accent/10 text-accent">
                <Radar className="h-4 w-4 animate-pulse-soft" aria-hidden />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-slate-100">Investigation in progress</h2>
                <p className="mt-0.5 text-[10px] text-slate-500">
                  Simulated collection · public sources only
                </p>
              </div>
            </div>
            <p className="mt-3 break-all font-mono text-[12px] text-cyan-100">{identifier}</p>
          </div>
          <span className="flex items-center gap-1.5 rounded-md border border-line bg-ink-900/60 px-2 py-1 font-mono text-[9px] tabular-nums text-slate-400">
            <Clock3 className="h-2.5 w-2.5" aria-hidden />
            {formatDuration(elapsed)}
          </span>
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between text-[10px]">
            <span className="font-medium text-slate-300">{progress.label}</span>
            <span className="font-mono tabular-nums text-slate-500">{progress.progress}%</span>
          </div>
          <div
            className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink-700"
            role="progressbar"
            aria-valuenow={progress.progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Investigation progress"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-teal to-accent transition-[width] duration-500 ease-out"
              style={{ width: `${Math.max(4, progress.progress)}%` }}
            />
          </div>
        </div>
      </div>

      <div className="relative px-6 py-5">
        <ol className="space-y-4">
          {INVESTIGATION_STAGES.map((stage, index) => {
            const isComplete = progress.stageIndex > index
            const isActive = progress.stageIndex === index
            return (
              <li key={stage.label} className="flex items-start gap-3">
                <span
                  className={cn(
                    'mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border transition-colors',
                    isComplete && 'border-verified/30 bg-verified/10 text-verified',
                    isActive && 'border-accent/40 bg-accent/10 text-accent',
                    !isComplete && !isActive && 'border-line bg-ink-800 text-slate-600',
                  )}
                >
                  {isComplete ? (
                    <Check className="h-3 w-3" aria-hidden />
                  ) : isActive ? (
                    <Loader2 className="h-3 w-3 animate-spin" aria-hidden />
                  ) : (
                    <span className="font-mono text-[9px]">{index + 1}</span>
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p
                    className={cn(
                      'text-[12px] font-medium',
                      isActive ? 'text-slate-100' : isComplete ? 'text-slate-300' : 'text-slate-600',
                    )}
                  >
                    {stage.label}
                  </p>
                  <p className={cn('mt-0.5 text-[10px] leading-relaxed', isActive ? 'text-slate-400' : 'text-slate-600')}>
                    {isActive ? progress.detail : stage.detail}
                  </p>
                </div>
                {isActive ? (
                  <span className="mt-1 rounded border border-accent/20 bg-accent/[0.07] px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.1em] text-accent/80">
                    Running
                  </span>
                ) : null}
              </li>
            )
          })}
        </ol>

        <div className="mt-6 flex flex-col gap-3 border-t border-line-soft pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[10px] leading-relaxed text-slate-500">
            Results are synthetic demonstration records. Do not use them for real-world decisions.
          </p>
          <button type="button" onClick={onCancel} className="btn btn-outline btn-sm shrink-0">
            <X className="h-3.5 w-3.5" aria-hidden />
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
