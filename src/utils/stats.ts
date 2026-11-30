import type {
  DashboardStats,
  Investigation,
  InvestigationListItem,
} from '@/types'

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
  const totalInvestigations = investigations.length
  const foundMatches = investigations.reduce((sum, inv) => sum + inv.foundCount, 0)
  const profilesDiscovered = foundMatches

  // Weighted mean confidence: weight each investigation's average confidence
  // by its found count so investigations with more discovered profiles
  // contribute proportionally more to the overall mean.
  const weightedConfidenceSum = investigations.reduce(
    (sum, inv) => sum + (inv.averageConfidence ?? 0) * inv.foundCount,
    0,
  )
  const averageConfidence =
    foundMatches === 0 ? null : Math.round(weightedConfidenceSum / foundMatches)

  const completed = investigations.filter(
    (investigation) => investigation.status === 'completed',
  ).length
  const completedWithErrors = investigations.filter(
    (investigation) => investigation.status === 'completed_with_errors',
  ).length
  const successful = completed

  return {
    totalInvestigations,
    profilesDiscovered,
    foundMatches,
    averageConfidence,
    // Success rate counts only fully completed investigations, not
    // completed_with_errors (partial coverage).
    successRate: totalInvestigations === 0 ? 0 : Math.round((successful / totalInvestigations) * 100),
    // Partial coverage rate surfaces investigations that completed but
    // had connector errors, so operators can distinguish full success
    // from degraded completion.
    partialCoverageRate:
      totalInvestigations === 0 ? 0 : Math.round((completedWithErrors / totalInvestigations) * 100),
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
