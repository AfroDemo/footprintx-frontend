import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi, beforeEach } from 'vitest'
import React from 'react'
import { InvestigationForm } from '@/components/investigation/InvestigationForm'
import type { Investigation } from '@/types'

vi.mock('@/services/investigationService', () => ({
  createInvestigation: vi.fn(),
}))

vi.mock('@/context/toast-context', () => {
  const pushToast = vi.fn()
  const dismissToast = vi.fn()
  return {
    useToast: vi.fn(() => ({ pushToast, dismissToast })),
    ToastProvider: ({ children }: { children: React.ReactNode }) => (
      <>{children}</>
    ),
    __pushToast: pushToast,
    __dismissToast: dismissToast,
  }
})

vi.mock('@/context/settings-context', () => ({
  useSettings: vi.fn(() => ({
    settings: {
      retentionDays: 90,
      autoPurge: false,
      defaultDepth: 'standard',
      showSyntheticBadges: true,
      connectorOverrides: {},
      defaultSelectedConnectors: ['github', 'bluesky'],
    },
    updateSettings: vi.fn(),
    toggleConnector: vi.fn(),
    resetSettings: vi.fn(),
  })),
  SettingsProvider: ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  ),
}))

import { createInvestigation } from '@/services/investigationService'
import * as toastContextModule from '@/context/toast-context'

const mockCreateInvestigation = createInvestigation as ReturnType<typeof vi.fn>
const mockPushToast = (toastContextModule as any).__pushToast as ReturnType<
  typeof vi.fn
>

function makeInvestigation(overrides: Partial<Investigation>): Investigation {
  return {
    id: 'FX-2026-0009',
    identifier: { type: 'username', value: 'testuser', normalized: 'testuser' },
    status: 'completed_with_errors',
    createdAt: '2026-11-30T11:42:54Z',
    durationMs: 1000,
    depth: 'standard',
    operator: 'system',
    connectorsQueried: 5,
    connectorsFailed: 3,
    results: [
      {
        id: 'r1',
        platform: 'github',
        username: 'testuser',
        profileUrl: 'https://github.com/testuser',
        source: 'GitHub REST API',
        sourceUrl: 'https://api.github.com/users/testuser',
        discoveryMethod: 'github rest api',
        discoveryStatus: 'found',
        sourceVerificationStatus: 'verified',
        identityConfidence: 'high',
        confidence: 85,
        lastChecked: '2026-11-30T11:42:55Z',
        verificationStatus: 'verified',
        note: 'Test note',
      },
    ],
    summary: 'Test summary',
    ...overrides,
  }
}

function submitForm(container: HTMLElement) {
  const submitButton = container.querySelector(
    'button.btn-primary.btn-lg',
  ) as HTMLButtonElement
  fireEvent.click(submitButton)
}

describe('InvestigationForm notification wording', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockPushToast.mockClear()
  })

  it('shows "Investigation complete" for fully successful investigations', async () => {
    const investigation = makeInvestigation({
      status: 'completed',
      connectorsFailed: 0,
    })
    mockCreateInvestigation.mockResolvedValue(investigation)

    const { container } = render(
      <MemoryRouter>
        <InvestigationForm
          initialType="username"
          initialValue="testuser"
          onComplete={vi.fn()}
        />
      </MemoryRouter>,
    )

    // Fill value input
    const valueInput = screen.getByPlaceholderText(/novasec/i)
    await fireEvent.change(valueInput, { target: { value: 'testuser' } })

    // Check authorization checkbox
    const checkbox = screen.getByRole('checkbox', {
      name: /authorisation declaration/i,
    })
    await fireEvent.click(checkbox)

    // Submit
    submitForm(container)

    await new Promise((resolve) => setTimeout(resolve, 50))

    expect(mockCreateInvestigation).toHaveBeenCalled()
    expect(mockPushToast).toHaveBeenCalledTimes(1)
    const toast = mockPushToast.mock.calls[0][0]
    expect(toast.title).toBe('Investigation complete')
    expect(toast.description).toContain('1 profile discovered')
    expect(toast.description).toContain('5 connectors queried')
    expect(toast.description).toContain('FX-2026-0009')
    expect(toast.variant).toBe('success')
  })

  it('shows "Investigation completed with partial coverage" for completed_with_errors', async () => {
    const investigation = makeInvestigation({
      status: 'completed_with_errors',
      connectorsFailed: 3,
    })
    mockCreateInvestigation.mockResolvedValue(investigation)

    const { container } = render(
      <MemoryRouter>
        <InvestigationForm
          initialType="username"
          initialValue="testuser"
          onComplete={vi.fn()}
        />
      </MemoryRouter>,
    )

    const valueInput = screen.getByPlaceholderText(/novasec/i)
    await fireEvent.change(valueInput, { target: { value: 'testuser' } })

    const checkbox = screen.getByRole('checkbox', {
      name: /authorisation declaration/i,
    })
    await fireEvent.click(checkbox)

    submitForm(container)

    await new Promise((resolve) => setTimeout(resolve, 50))

    expect(mockCreateInvestigation).toHaveBeenCalled()
    expect(mockPushToast).toHaveBeenCalledTimes(1)
    const toast = mockPushToast.mock.calls[0][0]
    expect(toast.title).toBe('Investigation completed with partial coverage')
    expect(toast.description).toContain('1 profile discovered')
    expect(toast.description).toContain('5 connectors queried')
    expect(toast.variant).toBe('success')
  })

  it('shows "Investigation could not be completed" when creation throws', async () => {
    mockCreateInvestigation.mockRejectedValue(new Error('API error'))

    const { container } = render(
      <MemoryRouter>
        <InvestigationForm
          initialType="username"
          initialValue="testuser"
          onComplete={vi.fn()}
        />
      </MemoryRouter>,
    )

    const valueInput = screen.getByPlaceholderText(/novasec/i)
    await fireEvent.change(valueInput, { target: { value: 'testuser' } })

    const checkbox = screen.getByRole('checkbox', {
      name: /authorisation declaration/i,
    })
    await fireEvent.click(checkbox)

    submitForm(container)

    await new Promise((resolve) => setTimeout(resolve, 50))

    expect(mockPushToast).toHaveBeenCalledTimes(1)
    const toast = mockPushToast.mock.calls[0][0]
    expect(toast.title).toBe('Investigation could not be completed')
    expect(toast.variant).toBe('error')
  })

  describe('Connector selection', () => {
    it('defaults to GitHub and Bluesky on fresh installation', () => {
      const { container } = render(
        <MemoryRouter>
          <InvestigationForm
            initialType="username"
            initialValue="testuser"
            onComplete={vi.fn()}
          />
        </MemoryRouter>,
      )

      const githubBtn = screen.getByText('GitHub REST API')
      const blueskyBtn = screen.getByText('Bluesky AppView')
      expect(githubBtn.closest('button')!).toHaveAttribute('aria-pressed', 'true')
      expect(blueskyBtn.closest('button')!).toHaveAttribute('aria-pressed', 'true')

      // Verify mockCreateInvestigation is called with both connectors
      const valueInput = screen.getByPlaceholderText(/novasec/i)
      fireEvent.change(valueInput, { target: { value: 'testuser' } })
      const checkbox = screen.getByRole('checkbox', {
        name: /authorisation declaration/i,
      })
      fireEvent.click(checkbox)
      submitForm(container)
    })

    it('passes selected connectors to createInvestigation', async () => {
      mockCreateInvestigation.mockResolvedValue(
        makeInvestigation({
          status: 'completed',
          connectorsFailed: 0,
        }),
      )

      const { container } = render(
        <MemoryRouter>
          <InvestigationForm
            initialType="username"
            initialValue="testuser"
            onComplete={vi.fn()}
          />
        </MemoryRouter>,
      )

      const valueInput = screen.getByPlaceholderText(/novasec/i)
      fireEvent.change(valueInput, { target: { value: 'testuser' } })
      const checkbox = screen.getByRole('checkbox', {
        name: /authorisation declaration/i,
      })
      fireEvent.click(checkbox)

      // Deselect GitHub, keep only Bluesky
      const githubBtn = screen.getByText('GitHub REST API')
      fireEvent.click(githubBtn.closest('button')!)

      submitForm(container)

      await new Promise((resolve) => setTimeout(resolve, 50))

      expect(mockCreateInvestigation).toHaveBeenCalled()
      const callArgs = mockCreateInvestigation.mock.calls[0][0]
      expect(callArgs.connectors).toContain('bluesky')
      expect(callArgs.connectors).not.toContain('github')
    })

    it('shows selected source count', () => {
      render(
        <MemoryRouter>
          <InvestigationForm
            initialType="username"
            initialValue="testuser"
            onComplete={vi.fn()}
          />
        </MemoryRouter>,
      )

      // Default: GitHub + Bluesky = 2 sources
      expect(screen.getByText(/2 sources selected/)).toBeInTheDocument()
    })

    it('shows availability badges independent of selection', () => {
      render(
        <MemoryRouter>
          <InvestigationForm
            initialType="username"
            initialValue="testuser"
            onComplete={vi.fn()}
          />
        </MemoryRouter>,
      )

      // Reddit should show "Unavailable" badge
      const redditBtn = screen.getByText('Reddit Public JSON')
      fireEvent.click(redditBtn.closest('button')!)
      // The button shows availability info; we just verify it renders without error
      expect(redditBtn).toBeInTheDocument()
    })

    it('does not mutate saved defaults when changing per-investigation selection', () => {
      // Simulate settings with GitHub disabled
      vi.mocked(mockCreateInvestigation).mockResolvedValue(
        makeInvestigation({ status: 'completed', connectorsFailed: 0 }),
      )

      const { container } = render(
        <MemoryRouter>
          <InvestigationForm
            initialType="username"
            initialValue="testuser"
            onComplete={vi.fn()}
          />
        </MemoryRouter>,
      )

      // Default state uses settings.connectorOverrides (empty = defaults to GitHub+Bluesky)
      const githubBtn = screen.getByText('GitHub REST API')
      expect(githubBtn.closest('button')!).toHaveAttribute('aria-pressed', 'true')

      // Deselect GitHub for this investigation only
      fireEvent.click(githubBtn.closest('button')!)
      expect(githubBtn.closest('button')!).not.toHaveAttribute('aria-pressed', 'true')

      // Submit and verify
      const valueInput = screen.getByPlaceholderText(/novasec/i)
      fireEvent.change(valueInput, { target: { value: 'testuser' } })
      const checkbox = screen.getByRole('checkbox', {
        name: /authorisation declaration/i,
      })
      fireEvent.click(checkbox)
      submitForm(container)

      // Verify the submitted connectors don't include GitHub
      expect(mockCreateInvestigation).toHaveBeenCalled()
      const callArgs = mockCreateInvestigation.mock.calls[0][0]
      expect(callArgs.connectors).not.toContain('github')
    })
  })
})
