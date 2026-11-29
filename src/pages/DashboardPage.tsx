import { Link } from 'react-router-dom'
import { FileBarChart, Radar } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { DemoNotice } from '@/components/common/DemoNotice'
import { StatsGrid } from '@/components/dashboard/StatsGrid'
import { ActivityChart } from '@/components/dashboard/ActivityChart'
import { QuickInvestigation } from '@/components/dashboard/QuickInvestigation'
import { RecentInvestigations } from '@/components/dashboard/RecentInvestigations'
import { ConnectorHealth } from '@/components/dashboard/ConnectorHealth'
import { useInvestigations } from '@/context/investigations-context'
import { useMemo } from 'react'
import { getDashboardStats } from '@/utils/stats'
import { buildActivitySeries } from '@/utils/activity'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function DashboardPage() {
  useDocumentTitle('Dashboard')
  const { investigations } = useInvestigations()
  const stats = getDashboardStats(investigations)
  const series = useMemo(() => buildActivitySeries(investigations), [investigations])

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Operations overview"
        title="Digital footprint intelligence"
        description="Aggregate permitted public signals into a single, auditable investigation record — with clear separation between verified profiles and unconfirmed matches."
        actions={
          <>
            <Link to="/reports" className="btn btn-outline">
              <FileBarChart className="h-3.5 w-3.5" aria-hidden />
              Reports
            </Link>
            <Link to="/investigate" className="btn btn-primary">
              <Radar className="h-4 w-4" aria-hidden />
              New investigation
            </Link>
          </>
        }
      />

      <DemoNotice />

      <StatsGrid stats={stats} series={series} />

      <div className="grid gap-4 xl:grid-cols-3">
        <ActivityChart data={series} className="h-full xl:col-span-2" />
        <QuickInvestigation />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <RecentInvestigations />
        </div>
        <ConnectorHealth />
      </div>
    </div>
  )
}
