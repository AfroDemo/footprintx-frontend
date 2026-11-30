import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { ConnectorHealth } from '@/components/dashboard/ConnectorHealth'

vi.mock('@/services/investigationService', () => ({
  listConnectors: vi.fn(),
}))

import { listConnectors } from '@/services/investigationService'

const mockListConnectors = listConnectors as ReturnType<typeof vi.fn>

const makeConnector = (overrides: Partial<{
  id: string
  name: string
  platform: string
  category: string
  description: string
  status: string
  enabled: boolean
  latencyMs: number | null
  rateLimit: string | null
  auth: string
  docsUrl: string | null
}> = {}) => ({
  id: 'test-connector',
  name: 'Test Connector',
  platform: 'github',
  category: 'developer',
  description: 'Test connector',
  status: 'operational',
  enabled: true,
  latencyMs: 100,
  rateLimit: '60 req/h',
  auth: 'public',
  docsUrl: 'https://example.com/docs',
  ...overrides,
})

describe('ConnectorHealth', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows Operational status for operational connectors', async () => {
    mockListConnectors.mockResolvedValue([makeConnector({ status: 'operational' })])

    render(
      <MemoryRouter>
        <ConnectorHealth />
      </MemoryRouter>,
    )

    await screen.findByText('Operational')
  })

  it('shows Limited availability status for degraded connectors', async () => {
    mockListConnectors.mockResolvedValue([makeConnector({ status: 'degraded' })])

    render(
      <MemoryRouter>
        <ConnectorHealth />
      </MemoryRouter>,
    )

    await screen.findByText('Limited availability')
  })

  it('shows Unavailable status for offline connectors', async () => {
    mockListConnectors.mockResolvedValue([makeConnector({ status: 'offline' })])

    render(
      <MemoryRouter>
        <ConnectorHealth />
      </MemoryRouter>,
    )

    await screen.findByText('Unavailable')
  })

  it('shows loading state while fetching', async () => {
    mockListConnectors.mockResolvedValue([])

    render(
      <MemoryRouter>
        <ConnectorHealth />
      </MemoryRouter>,
    )

    expect(screen.getByText('Loading connector status…')).toBeInTheDocument()
  })
})
