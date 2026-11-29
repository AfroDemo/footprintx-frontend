import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/utils/cn'
import { Sparkline } from './Sparkline'

type Accent = 'cyan' | 'emerald' | 'amber' | 'slate' | 'rose'

const ACCENTS: Record<Accent, { icon: string; spark: string; line: string }> = {
  cyan: { icon: 'border-accent/20 bg-accent/10 text-accent', spark: '#22d3ee', line: 'from-accent/70' },
  emerald: { icon: 'border-verified/20 bg-verified/10 text-verified', spark: '#34d399', line: 'from-verified/70' },
  amber: { icon: 'border-possible/20 bg-possible/10 text-possible', spark: '#fbbf24', line: 'from-possible/70' },
  slate: { icon: 'border-line bg-ink-750 text-slate-400', spark: '#94a3b8', line: 'from-slate-400/50' },
  rose: { icon: 'border-danger/20 bg-danger/10 text-danger', spark: '#fb7185', line: 'from-danger/70' },
}

interface StatCardProps {
  label: string
  value: string | number
  hint?: string
  icon: LucideIcon
  accent?: Accent
  spark?: number[]
  footer?: ReactNode
  className?: string
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  accent = 'cyan',
  spark,
  footer,
  className,
}: StatCardProps) {
  const styles = ACCENTS[accent]

  return (
    <div className={cn('panel group relative overflow-hidden p-4 sm:p-5', className)}>
      <span
        className={cn('absolute inset-x-0 top-0 h-px bg-gradient-to-r to-transparent', styles.line)}
        aria-hidden
      />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="label-xs">{label}</p>
          <p className="mt-2.5 text-2xl font-semibold tracking-tight text-slate-50 tabular-nums sm:text-[28px]">
            {value}
          </p>
          {hint ? <p className="mt-1 truncate text-[11px] text-slate-500">{hint}</p> : null}
        </div>
        <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-lg border', styles.icon)}>
          <Icon className="h-4 w-4" aria-hidden />
        </span>
      </div>
      {spark ? (
        <div className="pointer-events-none mt-3 opacity-80">
          <Sparkline data={spark} color={styles.spark} className="h-7 w-full" />
        </div>
      ) : null}
      {footer ? <div className="mt-3 border-t border-line-soft pt-2.5">{footer}</div> : null}
    </div>
  )
}
