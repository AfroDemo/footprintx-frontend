import { Link } from 'react-router-dom'
import { ArrowUpRight, AtSign, Fingerprint, Mail, Phone } from 'lucide-react'
import type { IdentifierType, Investigation } from '@/types'
import { InvestigationStatusBadge } from '@/components/common/Badge'
import { EmptyState } from '@/components/common/EmptyState'
import { formatRelativeTime, identifierTypeLabel } from '@/utils/format'
import { cn } from '@/utils/cn'

const TYPE_ICONS: Record<IdentifierType, typeof AtSign> = {
  username: AtSign,
  email: Mail,
  phone: Phone,
}

interface RecentInvestigationsProps {
  investigations: Investigation[]
}

export function RecentInvestigations({ investigations }: RecentInvestigationsProps) {
  const recent = investigations.slice(0, 5)

  return (
    <div className="panel flex flex-col overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-line-soft px-5 py-4">
        <div>
          <h2 className="text-[13px] font-semibold text-slate-100">Recent investigations</h2>
          <p className="mt-1 text-[11px] text-slate-500">Latest activity across the workspace</p>
        </div>
        <Link
          to="/investigations"
          className="flex items-center gap-1 text-[10px] font-medium text-slate-400 transition-colors hover:text-cyan-200"
        >
          View all
          <ArrowUpRight className="h-3 w-3" aria-hidden />
        </Link>
      </div>

      {recent.length === 0 ? (
        <EmptyState
          icon={Fingerprint}
          title="No investigations yet"
          description="Start with a username, email address or phone number to build your first report."
          action={
            <Link to="/investigate" className="btn btn-primary btn-sm">
              Start an investigation
            </Link>
          }
        />
      ) : (
        <div className="divide-y divide-line-soft/70">
          {recent.map((investigation) => {
            const Icon = TYPE_ICONS[investigation.identifier.type]
            return (
              <Link
                key={investigation.id}
                to={`/investigations/${investigation.id}`}
                className="group flex items-center gap-3 px-5 py-3 transition-colors hover:bg-ink-750/40"
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-line bg-ink-800 text-slate-400 transition-colors group-hover:border-accent/25 group-hover:text-accent">
                  <Icon className="h-3.5 w-3.5" aria-hidden />
                </span>

                <div className="min-w-0 flex-1">
                  <p className="truncate font-mono text-[12px] text-slate-200 transition-colors group-hover:text-cyan-100">
                    {investigation.identifier.value}
                  </p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-slate-500">
                    <span className="font-mono">{investigation.id}</span>
                    <span className="text-slate-700">·</span>
                    <span>{identifierTypeLabel(investigation.identifier.type)}</span>
                    <span className="text-slate-700 sm:hidden">·</span>
                    <span className="sm:hidden">{(investigation.results ?? []).length} profiles</span>
                  </div>
                </div>

                <div className="hidden flex-col items-end gap-1 sm:flex">
                  <InvestigationStatusBadge status={investigation.status} />
                  <span className="text-[10px] text-slate-500">
                    {(investigation.results ?? []).length} profiles
                  </span>
                </div>

                <div className="hidden w-14 text-right text-[10px] text-slate-500 md:block">
                  {formatRelativeTime(investigation.createdAt)}
                </div>

                <ArrowUpRight
                  className={cn(
                    'h-3.5 w-3.5 shrink-0 text-slate-600 transition-colors group-hover:text-accent',
                  )}
                  aria-hidden
                />
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
