import { Activity, Fingerprint, Radar, ShieldCheck, TriangleAlert } from 'lucide-react'
import type { ActivityPoint, DashboardStats } from '@/types'
import { StatCard } from '@/components/common/StatCard'
import { formatNumber } from '@/utils/format'

export function StatsGrid({ stats, series }: { stats: DashboardStats; series: ActivityPoint[] }) {
  const investigationSeries = series.map((point) => point.investigations)
  const profileSeries = series.map((point) => point.profiles)
  const foundShare =
    stats.profilesDiscovered === 0
      ? 0
      : Math.round((stats.foundMatches / stats.profilesDiscovered) * 100)

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <StatCard
        label="Investigations"
        value={formatNumber(stats.totalInvestigations)}
        hint={`${stats.successRate}% fully completed · ${stats.partialCoverageRate}% completed with errors`}
        icon={Radar}
        accent="cyan"
        spark={investigationSeries}
      />
      <StatCard
        label="Profiles discovered"
        value={formatNumber(stats.profilesDiscovered)}
        hint="Normalised public records"
        icon={Fingerprint}
        accent="slate"
        spark={profileSeries}
      />
      <StatCard
        label="Profiles found"
        value={formatNumber(stats.foundMatches)}
        hint={`${foundShare}% of discovered profiles`}
        icon={ShieldCheck}
        accent="emerald"
      />
      <StatCard
        label="Mean confidence"
        value={stats.averageConfidence === null ? 'N/A' : `${stats.averageConfidence}%`}
        hint="Heuristic score — not identity proof"
        icon={TriangleAlert}
        accent="amber"
        footer={
          <span className="flex items-center gap-1.5 text-[10px] text-slate-500">
            <Activity className="h-3 w-3 text-slate-600" aria-hidden />
            Heuristic only
          </span>
        }
      />
    </div>
  )
}
