import type { ReactNode } from 'react'
import { CircleDot, ShieldCheck, TriangleAlert } from 'lucide-react'
import type { DiscoveryStatus, IdentityConfidence, InvestigationStatus, SourceVerificationStatus } from '@/types'
import { cn } from '@/utils/cn'
import { Tooltip } from './Tooltip'

const DISCOVERY_CONFIG: Record<
  DiscoveryStatus,
  { label: string; description: string; className: string; dot: string }
> = {
  found: {
    label: 'Found',
    description:
      'Public profile discovered by the source API. Source verification confirms the profile exists — it does not establish that accounts belong to the same person.',
    className: 'border-verified/25 bg-verified/10 text-emerald-300',
    dot: 'bg-verified',
  },
  'not-found': {
    label: 'Not found',
    description:
      'The source returned no matching public profile for this identifier.',
    className: 'border-slate-500/25 bg-slate-500/10 text-slate-300',
    dot: 'bg-slate-400',
  },
  error: {
    label: 'Error',
    description:
      'The source could not be queried or returned an error. Treat as unconfirmed.',
    className: 'border-danger/25 bg-danger/10 text-rose-300',
    dot: 'bg-danger',
  },
}

const VERIFICATION_CONFIG: Record<
  SourceVerificationStatus,
  { label: string; className: string }
> = {
  verified: {
    label: 'Source verified',
    className: 'text-emerald-300',
  },
  unverified: {
    label: 'Source unverified',
    className: 'text-slate-400',
  },
}

const IDENTITY_CONFIDENCE_CONFIG: Record<
  IdentityConfidence,
  { label: string; className: string }
> = {
  high: {
    label: 'High identity confidence',
    className: 'text-emerald-300',
  },
  medium: {
    label: 'Medium identity confidence',
    className: 'text-amber-300',
  },
  low: {
    label: 'Low identity confidence',
    className: 'text-slate-400',
  },
}

export function DiscoveryStatusBadge({ status, className }: { status: DiscoveryStatus; className?: string }) {
  const config = DISCOVERY_CONFIG[status]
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

export function SourceVerificationBadge({ status, className }: { status: SourceVerificationStatus; className?: string }) {
  const config = VERIFICATION_CONFIG[status]
  return (
    <Tooltip label={config.label === 'Source verified' ? 'Profile existence confirmed by the source API.' : 'Profile existence not confirmed by the source API.'}>
      <span
        className={cn(
          'inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[9px] font-semibold',
          config.className,
          className,
        )}
        tabIndex={0}
      >
        <span className={cn('h-1.5 w-1.5 rounded-full', config.className.includes('text-emerald') ? 'bg-verified' : 'bg-slate-400')} aria-hidden />
        {config.label}
      </span>
    </Tooltip>
  )
}

export function IdentityConfidenceBadge({ confidence, className }: { confidence: IdentityConfidence; className?: string }) {
  const config = IDENTITY_CONFIDENCE_CONFIG[confidence]
  return (
    <Tooltip label='Heuristic estimate that multiple profiles belong to the same person. Not proof of common identity — requires manual verification.'>
      <span
        className={cn(
          'inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[9px] font-semibold',
          config.className,
          className,
        )}
        tabIndex={0}
      >
        <span className={cn('h-1.5 w-1.5 rounded-full', config.className.includes('text-emerald') ? 'bg-verified' : config.className.includes('text-amber') ? 'bg-possible' : 'bg-slate-400')} aria-hidden />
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
  completed_with_errors: {
    label: 'Completed — Partial Coverage',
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

export function WarningNote({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-2 rounded-lg border border-possible/20 bg-possible/[0.06] px-3 py-2 text-[11px] leading-relaxed text-amber-200/80">
      <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-possible" aria-hidden />
      <span>{children}</span>
    </div>
  )
}
