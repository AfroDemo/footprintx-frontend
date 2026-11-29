import { Fingerprint, Gauge, ShieldCheck, TriangleAlert } from 'lucide-react'
import type { Investigation } from '@/types'
import { getInvestigationStats } from '@/utils/stats'
import { cn } from '@/utils/cn'

const TONES = {
  cyan: 'border-accent/20 bg-accent/10 text-accent',
  emerald: 'border-verified/20 bg-verified/10 text-emerald-300',
  amber: 'border-possible/20 bg-possible/10 text-amber-300',
  rose: 'border-danger/20 bg-danger/10 text-danger',
  slate: 'border-line bg-ink-750 text-slate-400',
} as const

export function ResultsSummary({ investigation }: { investigation: Investigation }) {
  const stats = getInvestigationStats(investigation)

  const items = [
    { label: 'Profiles discovered', value: stats.total, icon: Fingerprint, tone: 'cyan' as const },
    { label: 'Found', value: stats.found, icon: ShieldCheck, tone: 'emerald' as const },
    { label: 'Not found', value: stats.notFound, icon: TriangleAlert, tone: 'amber' as const },
    { label: 'Errors', value: stats.error, icon: TriangleAlert, tone: 'rose' as const },
    { label: 'Mean confidence', value: `${stats.averageConfidence}%`, icon: Gauge, tone: 'slate' as const },
  ]

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
      {items.map((item) => {
        const Icon = item.icon
        return (
          <div key={item.label} className="panel flex items-center gap-3 px-4 py-3.5">
            <span className={cn('grid h-8 w-8 shrink-0 place-items-center rounded-lg border', TONES[item.tone])}>
              <Icon className="h-3.5 w-3.5" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-slate-500">
                {item.label}
              </p>
              <p className="mt-0.5 text-lg font-semibold leading-tight tracking-tight text-slate-50 tabular-nums">
                {item.value}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  )
}
