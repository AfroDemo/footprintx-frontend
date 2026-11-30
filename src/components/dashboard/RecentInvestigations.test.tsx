import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { RecentInvestigations } from '@/components/dashboard/RecentInvestigations'
import type { InvestigationListItem } from '@/types'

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

describe('RecentInvestigations', () => {
  it('shows empty state when no investigations', () => {
    render(
      <MemoryRouter>
        <RecentInvestigations investigations={[]} />
      </MemoryRouter>,
    )
    expect(screen.getByText('No investigations yet')).toBeInTheDocument()
  })

  it('displays foundCount from list item, not results length', () => {
    render(
      <MemoryRouter>
        <RecentInvestigations
          investigations={[
            makeListItem({ id: 'FX-2026-0020', foundCount: 3, resultsCount: 10 }),
          ]}
        />
      </MemoryRouter>,
    )
    expect(screen.getAllByText(/^3 profiles?$/).length).toBeGreaterThan(0)
    expect(screen.queryAllByText(/^10$/).length).toBe(0)
  })

  it('shows zero profiles when foundCount is zero', () => {
    render(
      <MemoryRouter>
        <RecentInvestigations
          investigations={[
            makeListItem({ id: 'FX-2026-0021', foundCount: 0, resultsCount: 5 }),
          ]}
        />
      </MemoryRouter>,
    )
    expect(screen.getAllByText(/^0 profiles?$/).length).toBeGreaterThan(0)
  })

  it('limits to 5 recent investigations', () => {
    const items = Array.from({ length: 7 }, (_, i) =>
      makeListItem({ id: `FX-2026-003${i}`, foundCount: i }),
    )
    render(
      <MemoryRouter>
        <RecentInvestigations investigations={items} />
      </MemoryRouter>,
    )
    const links = screen.getAllByRole('link', { name: /FX-2026-003/ })
    expect(links.length).toBe(5)
  })
})
