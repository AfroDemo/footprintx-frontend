import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowLeft, Download, FileBarChart, Printer } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { DemoNotice } from '@/components/common/DemoNotice'
import { CopyButton } from '@/components/common/CopyButton'
import { EmptyState } from '@/components/common/EmptyState'
import { PrintableReport } from '@/components/reports/PrintableReport'
import { useInvestigations } from '@/context/investigations-context'
import { useToast } from '@/context/toast-context'
import { downloadInvestigationJson } from '@/services/export'
import { reportIdFor } from '@/utils/report'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function ReportDetailPage() {
  const { id = '' } = useParams()
  const location = useLocation()
  const { getInvestigation } = useInvestigations()
  const { pushToast } = useToast()
  const investigation = getInvestigation(id)

  useDocumentTitle(investigation ? `Report ${reportIdFor(investigation)}` : 'Report not found')

  const [generatedAt] = useState(() => new Date().toISOString())

  if (!investigation) {
    return (
      <div className="space-y-5">
        <PageHeader
          eyebrow="Report library"
          title="Report not found"
          description="The requested report does not exist in this workspace."
        />
        <div className="panel">
          <EmptyState
            icon={FileBarChart}
            title={`No report matches “${id}”`}
            description="The investigation may have been removed, or the link may be incorrect."
            action={
              <Link to="/reports" className="btn btn-outline btn-sm">
                Back to reports
              </Link>
            }
          />
        </div>
      </div>
    )
  }

  const handleExport = () => {
    downloadInvestigationJson(investigation)
    pushToast({
      title: 'Report exported',
      description: `${investigation.id}-report.json`,
      variant: 'success',
    })
  }

  return (
    <div className="space-y-4">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/reports"
          className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 transition-colors hover:text-cyan-200"
        >
          <ArrowLeft className="h-3 w-3" aria-hidden />
          All reports
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <CopyButton
            value={`${window.location.origin}${location.pathname}`}
            label="Copy report link"
            successMessage="Report link copied"
            className="border border-line bg-ink-850/60"
          />
          <button type="button" onClick={handleExport} className="btn btn-outline btn-sm">
            <Download className="h-3.5 w-3.5" aria-hidden />
            Export JSON
          </button>
          <button type="button" onClick={() => window.print()} className="btn btn-primary btn-sm">
            <Printer className="h-3.5 w-3.5" aria-hidden />
            Print report
          </button>
        </div>
      </div>

      <div className="no-print">
        <DemoNotice />
      </div>

      <PrintableReport investigation={investigation} generatedAt={generatedAt} />

      <p className="no-print text-center text-[9px] text-slate-600">
        Print uses your browser dialog. The report is formatted for A4 with application chrome
        removed.
      </p>
    </div>
  )
}
