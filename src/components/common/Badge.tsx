import type { ReactNode } from 'react'
import { CircleDot, ShieldCheck, TriangleAlert } from 'lucide-react'
import type { InvestigationStatus, MatchStatus } from '@/types'
import { cn } from '@/utils/cn'
import { Tooltip } from './Tooltip'

const MATCH_CONFIG: Record<
  MatchStatus,
  { label: string; description: string; className: string; dot: string }
> = {
  verified: {
    label: 'Verified',
    description:
      'Profile existence confirmed by the source API. This does not establish that accounts belong to the same person.',
    className: 'border-verified/25 bg-verified/10 text-emerald-300',
    dot: 'bg-verified',
  },
  possible: {
    label: 'Possible',
    description:
      'Username or handle similarity only. No ownership signal was found — manual verification is required.',
    className: 'border-possible/25 bg-possible/10 text-amber-300',
    dot: 'bg-possible',
  },
  unverified: {
    label: 'Unverified',
    description:
      'A record was returned by a source but could not be scored. Treat as unconfirmed until reviewed.',
    className: 'border-slate-500/25 bg-slate-500/10 text-slate-300',
    dot: 'bg-slate-400',
  },
}

export function MatchStatusBadge({ status, className }: { status: MatchStatus; className?: string }) {
  const config = MATCH_CONFIG[status]
  return (
    <Tooltip label={config.description}>
      <span
        className={cn(
          'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold',
          config.className,
          className,
        )}
        tabIndex={0}
      >
        <span className={cn('h-1.5 w-1.5 rounded-full', config.dot)} aria-hidden />
        {config.label}
      </span>
    </Tooltip>
  )
}

const INVESTIGATION_CONFIG: Record<
  InvestigationStatus,
  { label: string; className: string; dot: string; pulse?: boolean }
> = {
  completed: {
    label: 'Completed',
    className: 'border-verified/25 bg-verified/10 text-emerald-300',
    dot: 'bg-verified',
  },
  partial: {
    label: 'Partial',
    className: 'border-possible/25 bg-possible/10 text-amber-300',
    dot: 'bg-possible',
  },
  failed: {
    label: 'Failed',
    className: 'border-danger/25 bg-danger/10 text-rose-300',
    dot: 'bg-danger',
  },
  running: {
    label: 'Running',
    className: 'border-accent/25 bg-accent/10 text-cyan-300',
    dot: 'bg-accent',
    pulse: true,
  },
}

export function InvestigationStatusBadge({
  status,
  className,
}: {
  status: InvestigationStatus
  className?: string
}) {
  const config = INVESTIGATION_CONFIG[status]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold',
        config.className,
        className,
      )}
    >
      <span
        className={cn('h-1.5 w-1.5 rounded-full', config.dot, config.pulse && 'animate-pulse-soft')}
        aria-hidden
      />
      {config.label}
    </span>
  )
}

export function DemoBadge({ label = 'Demo data', className }: { label?: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md border border-amber-400/25 bg-amber-400/10 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-amber-300/90',
        className,
      )}
    >
      <CircleDot className="h-2.5 w-2.5" aria-hidden />
      {label}
    </span>
  )
}

export function SyntheticTag({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded border border-line bg-ink-900/80 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-slate-500',
        className,
      )}
      title="Synthetic demonstration record — not a real discovery"
    >
      <ShieldCheck className="h-2.5 w-2.5" aria-hidden />
      Synthetic
    </span>
  )
}

export function WarningNote({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-2 rounded-lg border border-possible/20 bg-possible/[0.06] px-3 py-2 text-[11px] leading-relaxed text-amber-200/80">
      <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-possible" aria-hidden />
      <span>{children}</span>
    </div>
  )
}
