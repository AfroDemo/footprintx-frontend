import type { DashboardStats, Investigation } from '@/types'

export interface InvestigationStats {
  total: number
  verified: number
  possible: number
  unverified: number
  averageConfidence: number
}

export function getInvestigationStats(investigation: Investigation): InvestigationStats {
  const { results } = investigation
  const verified = results.filter((result) => result.matchStatus === 'verified').length
  const possible = results.filter((result) => result.matchStatus === 'possible').length
  const unverified = results.filter((result) => result.matchStatus === 'unverified').length
  const averageConfidence =
    results.length === 0
      ? 0
      : Math.round(results.reduce((sum, result) => sum + result.confidence, 0) / results.length)

  return { total: results.length, verified, possible, unverified, averageConfidence }
}

export function getDashboardStats(investigations: Investigation[]): DashboardStats {
  const allResults = investigations.flatMap((investigation) => investigation.results)
  const verifiedMatches = allResults.filter((result) => result.matchStatus === 'verified').length
  const possibleMatches = allResults.filter((result) => result.matchStatus === 'possible').length
  const averageConfidence =
    allResults.length === 0
      ? 0
      : Math.round(allResults.reduce((sum, result) => sum + result.confidence, 0) / allResults.length)
  const successful = investigations.filter(
    (investigation) => investigation.status === 'completed' || investigation.status === 'partial',
  ).length

  return {
    totalInvestigations: investigations.length,
    profilesDiscovered: allResults.length,
    verifiedMatches,
    possibleMatches,
    averageConfidence,
    successRate: investigations.length === 0 ? 0 : Math.round((successful / investigations.length) * 100),
  }
}

export function countResultsByStatus(investigation: Investigation): Record<'all' | 'verified' | 'possible' | 'unverified', number> {
  const stats = getInvestigationStats(investigation)
  return {
    all: stats.total,
    verified: stats.verified,
    possible: stats.possible,
    unverified: stats.unverified,
  }
}
