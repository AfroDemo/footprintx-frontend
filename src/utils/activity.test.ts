import { describe, expect, it } from 'vitest'
import type { ActivityPoint, InvestigationListItem } from '@/types'
import { buildActivitySeries } from '@/utils/activity'

function makeListItem(overrides: Partial<InvestigationListItem>): InvestigationListItem {
  return {
    id: 'FX-2026-0001',
    identifier: { type: 'username', value: 'user', normalized: 'user' },
    status: 'completed',
    depth: 'standard',
    connectorsQueried: 5,
    connectorsFailed: 0,
    resultsCount: 0,
    foundCount: 0,
    notFoundCount: 0,
    errorCount: 0,
    averageConfidence: null,
    totalConfidence: 0,
    createdAt: '2026-11-01T10:00:00Z',
    durationMs: 1000,
    ...overrides,
  }
}

describe('buildActivitySeries', () => {
  it('returns empty points when no investigations', () => {
    const points = buildActivitySeries([])
    expect(points.length).toBe(14)
    expect(points.every((p) => p.investigations === 0 && p.profiles === 0)).toBe(true)
  })

  it('counts found profiles by date, not connector outcomes', () => {
    const points = buildActivitySeries([
      makeListItem({
        id: 'FX-2026-0010',
        createdAt: '2026-11-15T10:00:00Z',
        foundCount: 3,
        resultsCount: 10, // 10 connector outcomes but only 3 found
      }),
    ])

    const dayPoint = points.find((p) => p.date === '2026-11-15')
    expect(dayPoint).toBeDefined()
    expect(dayPoint!.investigations).toBe(1)
    expect(dayPoint!.profiles).toBe(3) // foundCount, not resultsCount
  })

  it('handles investigations with zero discoveries', () => {
    const points = buildActivitySeries([
      makeListItem({
        id: 'FX-2026-0011',
        createdAt: '2026-11-15T10:00:00Z',
        foundCount: 0,
        resultsCount: 5,
      }),
    ])

    const dayPoint = points.find((p) => p.date === '2026-11-15')
    expect(dayPoint!.investigations).toBe(1)
    expect(dayPoint!.profiles).toBe(0)
  })

  it('aggregates multiple investigations on the same date', () => {
    const points = buildActivitySeries([
      makeListItem({
        id: 'FX-2026-0012',
        createdAt: '2026-11-15T10:00:00Z',
        foundCount: 2,
      }),
      makeListItem({
        id: 'FX-2026-0013',
        createdAt: '2026-11-15T14:00:00Z',
        foundCount: 3,
      }),
    ])

    const dayPoint = points.find((p) => p.date === '2026-11-15')
    expect(dayPoint!.investigations).toBe(2)
    expect(dayPoint!.profiles).toBe(5)
  })

  it('spreads investigations across different dates', () => {
    const points = buildActivitySeries([
      makeListItem({
        id: 'FX-2026-0014',
        createdAt: '2026-11-10T10:00:00Z',
        foundCount: 1,
      }),
      makeListItem({
        id: 'FX-2026-0015',
        createdAt: '2026-11-12T10:00:00Z',
        foundCount: 2,
      }),
    ])

    expect(points.find((p) => p.date === '2026-11-10')!.profiles).toBe(1)
    expect(points.find((p) => p.date === '2026-11-11')!.profiles).toBe(0)
    expect(points.find((p) => p.date === '2026-11-12')!.profiles).toBe(2)
  })

  it('returns 14 points covering the window', () => {
    const points = buildActivitySeries([
      makeListItem({ createdAt: '2026-11-15T10:00:00Z', foundCount: 1 }),
    ])
    expect(points.length).toBe(14)
    const dates = points.map((p) => p.date)
    expect(dates).toContain('2026-11-15')
  })

  it('is typed as ActivityPoint[]', () => {
    const points: ActivityPoint[] = buildActivitySeries([])
    expect(points).toBeInstanceOf(Array)
  })
})
