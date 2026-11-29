import type { Investigation } from '@/types'
import { getInvestigationStats } from '@/utils/stats'

export interface ReportPayload {
  report: {
    generatedAt: string
    generator: string
    schemaVersion: string
    classification: string
    disclaimer: string
  }
  investigation: Investigation
  statistics: ReturnType<typeof getInvestigationStats>
}

export const DEMO_DISCLAIMER =
  'This report contains synthetic demonstration data generated for the FootprintX MVP. It does not describe real people or real online activity. A matching username does not establish that accounts belong to the same individual.'

export function buildReportPayload(investigation: Investigation): ReportPayload {
  return {
    report: {
      generatedAt: new Date().toISOString(),
      generator: 'FootprintX v0.1.0 (frontend checkpoint)',
      schemaVersion: '1.0',
      classification: 'DEMO — SYNTHETIC DATA',
      disclaimer: DEMO_DISCLAIMER,
    },
    investigation,
    statistics: getInvestigationStats(investigation),
  }
}

export function downloadJson(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

export function downloadInvestigationJson(investigation: Investigation): void {
  downloadJson(`${investigation.id}-report.json`, buildReportPayload(investigation))
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}
