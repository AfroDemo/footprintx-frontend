import { describe, expect, it } from 'vitest'
import type { InvestigationListItem } from '@/types'
import {
  getDashboardStats,
  getInvestigationStats,
  countResultsByStatus,
} from '@/utils/stats'

function makeListItem(overrides: Partial<InvestigationListItem>): InvestigationListItem {
  return {
    id: 'FX-2026-0001',
    identifier: { type: 'username', value: 'testuser', normalized: 'testuser' },
    status: 'completed',
    depth: 'standard',
    connectorsQueried: 5,
    connectorsFailed: 0,
    resultsCount: 2,
    foundCount: 2,
    notFoundCount: 0,
    errorCount: 0,
    averageConfidence: 85,
    totalConfidence: 170,
    createdAt: '2026-11-01T10:00:00Z',
    durationMs: 1000,
    ...overrides,
  }
}

describe('getDashboardStats', () => {
  it('returns zeros for empty investigation history', () => {
    const stats = getDashboardStats([])
    expect(stats.totalInvestigations).toBe(0)
    expect(stats.profilesDiscovered).toBe(0)
    expect(stats.foundMatches).toBe(0)
    expect(stats.averageConfidence).toBeNull()
    expect(stats.successRate).toBe(0)
    expect(stats.partialCoverageRate).toBe(0)
  })

  it('counts one investigation with two found profiles', () => {
    const stats = getDashboardStats([makeListItem({ foundCount: 2, averageConfidence: 85, totalConfidence: 170 })])
    expect(stats.totalInvestigations).toBe(1)
    expect(stats.foundMatches).toBe(2)
    expect(stats.profilesDiscovered).toBe(2)
    expect(stats.averageConfidence).toBe(85)
    expect(stats.successRate).toBe(100)
    expect(stats.partialCoverageRate).toBe(0)
  })

  it('handles mixed found, not-found and error outcomes via list item counts', () => {
    const stats = getDashboardStats([
      makeListItem({ id: 'FX-2026-0002', foundCount: 1, notFoundCount: 1, errorCount: 1, averageConfidence: 90, totalConfidence: 90 }),
      makeListItem({ id: 'FX-2026-0003', foundCount: 0, notFoundCount: 2, errorCount: 0, averageConfidence: null, totalConfidence: 0 }),
    ])
    expect(stats.totalInvestigations).toBe(2)
    expect(stats.foundMatches).toBe(1)
    expect(stats.profilesDiscovered).toBe(1)
    expect(stats.averageConfidence).toBe(90)
    expect(stats.successRate).toBe(100)
  })

  it('returns null average confidence when no discovered profiles', () => {
    const stats = getDashboardStats([
      makeListItem({ id: 'FX-2026-0004', foundCount: 0, averageConfidence: null, totalConfidence: 0 }),
    ])
    expect(stats.averageConfidence).toBeNull()
  })

  it('calculates weighted mean confidence across multiple investigations', () => {
    // Investigation A: 100 found profiles at 50% confidence => weight 100
    // Investigation B: 1 found profile at 100% confidence => weight 1
    // Weighted mean = (100*50 + 1*100) / 101 = 5100/101 ≈ 50
    const stats = getDashboardStats([
      makeListItem({ id: 'FX-2026-0005', foundCount: 100, averageConfidence: 50, totalConfidence: 5000 }),
      makeListItem({ id: 'FX-2026-0006', foundCount: 1, averageConfidence: 100, totalConfidence: 100 }),
    ])
    expect(stats.foundMatches).toBe(101)
    expect(stats.averageConfidence).toBe(50) // Math.round(5100/101) = 50
  })

  it('distinguishes fully completed from completed_with_errors', () => {
    const stats = getDashboardStats([
      makeListItem({ id: 'FX-2026-0007', status: 'completed', foundCount: 1 }),
      makeListItem({ id: 'FX-2026-0008', status: 'completed_with_errors', foundCount: 1 }),
      makeListItem({ id: 'FX-2026-0009', status: 'failed', foundCount: 0 }),
      makeListItem({ id: 'FX-2026-0010', status: 'running', foundCount: 0 }),
    ])
    expect(stats.totalInvestigations).toBe(4)
    expect(stats.successRate).toBe(25) // 1/4 fully completed
    expect(stats.partialCoverageRate).toBe(25) // 1/4 completed_with_errors
  })

  it('never returns NaN or Infinity', () => {
    const stats = getDashboardStats([
      makeListItem({ id: 'FX-2026-0011', foundCount: 0, averageConfidence: null, totalConfidence: 0 }),
      makeListItem({ id: 'FX-2026-0012', foundCount: 0, averageConfidence: null, totalConfidence: 0 }),
    ])
    expect(Number.isFinite(stats.averageConfidence ?? 0)).toBe(true)
    expect(Number.isFinite(stats.successRate)).toBe(true)
    expect(Number.isFinite(stats.partialCoverageRate)).toBe(true)
  })

  it('reconciles against the 7 persisted investigations (S4.2)', () => {
    // Authoritative data from the local SQLite database (footprintx.db)
    const investigations = [
      makeListItem({
        id: 'FX-2026-0001',
        identifier: { type: 'username', value: 'octocat', normalized: 'octocat' },
        status: 'completed_with_errors',
        connectorsQueried: 5,
        connectorsFailed: 3,
        resultsCount: 5,
        foundCount: 2,
        notFoundCount: 0,
        errorCount: 3,
        averageConfidence: 80,
        totalConfidence: 160,
        createdAt: '2026-11-30T05:49:12Z',
        durationMs: 5000,
      }),
      makeListItem({
        id: 'FX-2026-0002',
        identifier: {
          type: 'username',
          value: 'thisusernamedoesnotexistxyz12345',
          normalized: 'thisusernamedoesnotexistxyz12345',
        },
        status: 'completed_with_errors',
        connectorsQueried: 5,
        connectorsFailed: 3,
        resultsCount: 5,
        foundCount: 0,
        notFoundCount: 2,
        errorCount: 3,
        averageConfidence: null,
        totalConfidence: 0,
        createdAt: '2026-11-30T05:49:22Z',
        durationMs: 5000,
      }),
      makeListItem({
        id: 'FX-2026-0003',
        identifier: { type: 'email', value: 'test@example.com', normalized: 'test@example.com' },
        status: 'completed',
        connectorsQueried: 1,
        connectorsFailed: 0,
        resultsCount: 1,
        foundCount: 0,
        notFoundCount: 1,
        errorCount: 0,
        averageConfidence: null,
        totalConfidence: 0,
        createdAt: '2026-11-30T05:49:34Z',
        durationMs: 1000,
      }),
      makeListItem({
        id: 'FX-2026-0004',
        identifier: { type: 'phone', value: '+33612345678', normalized: '+33612345678' },
        status: 'completed',
        connectorsQueried: 0,
        connectorsFailed: 0,
        resultsCount: 0,
        foundCount: 0,
        notFoundCount: 0,
        errorCount: 0,
        averageConfidence: null,
        totalConfidence: 0,
        createdAt: '2026-11-30T05:49:43Z',
        durationMs: 0,
      }),
      makeListItem({
        id: 'FX-2026-0005',
        identifier: { type: 'username', value: 'afrodemo', normalized: 'afrodemo' },
        status: 'completed_with_errors',
        connectorsQueried: 5,
        connectorsFailed: 3,
        resultsCount: 5,
        foundCount: 1,
        notFoundCount: 1,
        errorCount: 3,
        averageConfidence: 85,
        totalConfidence: 85,
        createdAt: '2026-11-30T05:54:20Z',
        durationMs: 5000,
      }),
      makeListItem({
        id: 'FX-2026-0006',
        identifier: { type: 'username', value: 'afrodemo', normalized: 'afrodemo' },
        status: 'completed_with_errors',
        connectorsQueried: 5,
        connectorsFailed: 3,
        resultsCount: 5,
        foundCount: 1,
        notFoundCount: 1,
        errorCount: 3,
        averageConfidence: 85,
        totalConfidence: 85,
        createdAt: '2026-11-30T07:03:28Z',
        durationMs: 5000,
      }),
      makeListItem({
        id: 'FX-2026-0007',
        identifier: { type: 'username', value: 'afrodemoz', normalized: 'afrodemoz' },
        status: 'completed_with_errors',
        connectorsQueried: 5,
        connectorsFailed: 3,
        resultsCount: 5,
        foundCount: 1,
        notFoundCount: 1,
        errorCount: 3,
        averageConfidence: 85,
        totalConfidence: 85,
        createdAt: '2026-11-30T11:16:22Z',
        durationMs: 5000,
      }),
    ]

    const stats = getDashboardStats(investigations)

    // A. Investigations: 7
    expect(stats.totalInvestigations).toBe(7)

    // B. Profiles discovered: sum of foundCount = 2+0+0+0+1+1+1 = 5
    expect(stats.profilesDiscovered).toBe(5)

    // C. Profiles found: same value as profilesDiscovered (redundant metric)
    expect(stats.foundMatches).toBe(5)
    expect(stats.foundMatches).toBe(stats.profilesDiscovered)

    // D. Mean confidence: weighted = (80*2 + 85*1 + 85*1 + 85*1) / 5 = 415/5 = 83
    expect(stats.averageConfidence).toBe(83)

    // E. Completion rate: 2 fully completed / 7 = 28.57% ≈ 29%
    expect(stats.successRate).toBe(29)
    expect(stats.partialCoverageRate).toBe(71) // 5/7 completed_with_errors
  })
})

describe('getInvestigationStats', () => {
  it('counts discovery statuses from full investigation results', () => {
    const investigation = {
      id: 'FX-2026-0013',
      identifier: { type: 'username', value: 'user', normalized: 'user' },
      status: 'completed',
      createdAt: '2026-11-01T10:00:00Z',
      durationMs: 1000,
      depth: 'standard',
      operator: 'test',
      connectorsQueried: 3,
      connectorsFailed: 0,
      results: [
        { discoveryStatus: 'found', confidence: 90 } as any,
        { discoveryStatus: 'found', confidence: 80 } as any,
        { discoveryStatus: 'not-found', confidence: 0 } as any,
        { discoveryStatus: 'error', confidence: 0 } as any,
      ],
    } as any

    const stats = getInvestigationStats(investigation)
    expect(stats.total).toBe(2)
    expect(stats.found).toBe(2)
    expect(stats.notFound).toBe(1)
    expect(stats.error).toBe(1)
    expect(stats.averageConfidence).toBe(85)
  })

  it('returns null confidence when no found results', () => {
    const investigation = {
      results: [
        { discoveryStatus: 'not-found', confidence: 0 } as any,
        { discoveryStatus: 'error', confidence: 0 } as any,
      ],
    } as any

    const stats = getInvestigationStats(investigation)
    expect(stats.averageConfidence).toBeNull()
  })
})

describe('countResultsByStatus', () => {
  it('returns counts for all statuses', () => {
    const investigation = {
      results: [
        { discoveryStatus: 'found', confidence: 90 } as any,
        { discoveryStatus: 'found', confidence: 80 } as any,
        { discoveryStatus: 'not-found', confidence: 0 } as any,
      ],
    } as any

    const counts = countResultsByStatus(investigation)
    expect(counts.all).toBe(2)
    expect(counts.found).toBe(2)
    expect(counts['not-found']).toBe(1)
    expect(counts.error).toBe(0)
  })
})
