import { Activity, Fingerprint, Radar, ShieldCheck, TriangleAlert } from 'lucide-react'
import type { ActivityPoint, DashboardStats } from '@/types'
import { StatCard } from '@/components/common/StatCard'
import { formatNumber } from '@/utils/format'

export function StatsGrid({ stats, series }: { stats: DashboardStats; series: ActivityPoint[] }) {
  const investigationSeries = series.map((point) => point.investigations)
  const profileSeries = series.map((point) => point.profiles)
  const verifiedShare =
    stats.profilesDiscovered === 0
      ? 0
      : Math.round((stats.verifiedMatches / stats.profilesDiscovered) * 100)

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <StatCard
        label="Investigations"
        value={formatNumber(stats.totalInvestigations)}
        hint={`${stats.successRate}% completed or partial`}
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
        label="Verified matches"
        value={formatNumber(stats.verifiedMatches)}
        hint={`${verifiedShare}% of discovered profiles`}
        icon={ShieldCheck}
        accent="emerald"
      />
      <StatCard
        label="Possible matches"
        value={formatNumber(stats.possibleMatches)}
        hint="Require manual verification"
        icon={TriangleAlert}
        accent="amber"
        footer={
          <span className="flex items-center gap-1.5 text-[10px] text-slate-500">
            <Activity className="h-3 w-3 text-slate-600" aria-hidden />
            Mean confidence {stats.averageConfidence}%
          </span>
        }
      />
    </div>
  )
}
