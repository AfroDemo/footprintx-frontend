import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { StatsGrid } from '@/components/dashboard/StatsGrid'
import type { DashboardStats, ActivityPoint } from '@/types'

describe('StatsGrid', () => {
  it('uses partial coverage terminology in hint', () => {
    const stats: DashboardStats = {
      totalInvestigations: 7,
      profilesDiscovered: 5,
      foundMatches: 5,
      averageConfidence: 83,
      successRate: 29,
      partialCoverageRate: 71,
    }
    const series: ActivityPoint[] = []

    render(<StatsGrid stats={stats} series={series} />)

    expect(
      screen.getByText(/fully completed · 71% partial coverage/),
    ).toBeInTheDocument()
  })

  it('does not use completed with errors terminology', () => {
    const stats: DashboardStats = {
      totalInvestigations: 7,
      profilesDiscovered: 5,
      foundMatches: 5,
      averageConfidence: 83,
      successRate: 29,
      partialCoverageRate: 71,
    }
    const series: ActivityPoint[] = []

    render(<StatsGrid stats={stats} series={series} />)

    expect(
      screen.queryByText(/completed with errors/),
    ).not.toBeInTheDocument()
  })
})
