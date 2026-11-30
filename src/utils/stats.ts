import type { DashboardStats, Investigation, InvestigationListItem } from '@/types'

export interface InvestigationStats {
  total: number
  found: number
  notFound: number
  error: number
  averageConfidence: number | null
}

export function getInvestigationStats(investigation: Investigation): InvestigationStats {
  const results = investigation.results ?? []
  const found = results.filter((result) => result.discoveryStatus === 'found').length
  const notFound = results.filter((result) => result.discoveryStatus === 'not-found').length
  const error = results.filter((result) => result.discoveryStatus === 'error').length
  const foundResults = results.filter((result) => result.discoveryStatus === 'found')
  const averageConfidence =
    foundResults.length === 0
      ? null
      : Math.round(foundResults.reduce((sum, result) => sum + result.confidence, 0) / foundResults.length)

  return { total: found, found, notFound, error, averageConfidence }
}

export function getDashboardStats(investigations: InvestigationListItem[]): DashboardStats {
  const totalConfidence = investigations.reduce((sum, inv) => sum + inv.totalConfidence, 0)
  const foundMatches = investigations.reduce((sum, inv) => sum + inv.foundCount, 0)
  const averageConfidence =
    foundMatches === 0
      ? null
      : Math.round(totalConfidence / foundMatches)
  const successful = investigations.filter(
    (investigation) =>
      investigation.status === 'completed' ||
      investigation.status === 'completed_with_errors',
  ).length

  return {
    totalInvestigations: investigations.length,
    profilesDiscovered: foundMatches,
    foundMatches,
    averageConfidence,
    successRate: investigations.length === 0 ? 0 : Math.round((successful / investigations.length) * 100),
  }
}

export function countResultsByStatus(investigation: Investigation): Record<'all' | 'found' | 'not-found' | 'error', number> {
  const stats = getInvestigationStats(investigation)
  return {
    all: stats.total,
    found: stats.found,
    'not-found': stats.notFound,
    error: stats.error,
  }
}