import { Link } from 'react-router-dom'
import { FileBarChart, Radar } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { StatsGrid } from '@/components/dashboard/StatsGrid'
import { ActivityChart } from '@/components/dashboard/ActivityChart'
import { QuickInvestigation } from '@/components/dashboard/QuickInvestigation'
import { RecentInvestigations } from '@/components/dashboard/RecentInvestigations'
import { ConnectorHealth } from '@/components/dashboard/ConnectorHealth'
import { listInvestigations } from '@/services/investigationService'
import { getDashboardStats } from '@/utils/stats'
import { buildActivitySeries } from '@/utils/activity'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useEffect, useState } from 'react'

export function DashboardPage() {
  useDocumentTitle('Dashboard')
  const [investigations, setInvestigations] = useState<import('@/types').InvestigationListItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const data = await listInvestigations()
        if (!cancelled) setInvestigations(data)
      } catch {
        if (!cancelled) setInvestigations([])
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [])

  if (loading) {
    return (
      <div className="space-y-5">
        <PageHeader
          eyebrow="Operations overview"
          title="Digital footprint intelligence"
          description="Loading dashboard data from the backend."
        />
        <div className="panel p-8 text-center">
          <p className="text-[11px] text-slate-500">Loading dashboard data…</p>
        </div>
      </div>
    )
  }

  const stats = getDashboardStats(investigations)
  const series = buildActivitySeries(investigations)

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Operations overview"
        title="Digital footprint intelligence"
        description="Aggregate permitted public signals into a single, auditable investigation record — with clear separation between discovered profiles and unverified matches."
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

      <StatsGrid stats={stats} series={series} />

      <div className="grid gap-4 xl:grid-cols-3">
        <ActivityChart data={series} className="h-full xl:col-span-2" />
        <QuickInvestigation />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <RecentInvestigations investigations={investigations} />
        </div>
        <ConnectorHealth />
      </div>
    </div>
  )
}
