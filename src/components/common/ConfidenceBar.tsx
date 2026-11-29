import { confidenceLevel } from '@/utils/format'
import { cn } from '@/utils/cn'
import { Tooltip } from './Tooltip'

const LEVEL_STYLES = {
  high: { bar: 'bg-verified', text: 'text-emerald-300', label: 'High confidence' },
  medium: { bar: 'bg-possible', text: 'text-amber-300', label: 'Medium confidence' },
  low: { bar: 'bg-slate-400', text: 'text-slate-400', label: 'Low confidence' },
} as const

export function ConfidenceBar({ score, className }: { score: number; className?: string }) {
  const level = confidenceLevel(score)
  const styles = LEVEL_STYLES[level]

  return (
    <Tooltip label={`${styles.label} · heuristic score, not proof of identity`}>
      <span className={cn('inline-flex items-center gap-2', className)} tabIndex={0}>
        <span className="h-1.5 w-14 overflow-hidden rounded-full bg-ink-700">
          <span
            className={cn('block h-full rounded-full transition-[width] duration-500', styles.bar)}
            style={{ width: `${Math.max(4, Math.min(100, score))}%` }}
          />
        </span>
        <span className={cn('font-mono text-[11px] tabular-nums', styles.text)}>{score}%</span>
      </span>
    </Tooltip>
  )
}
