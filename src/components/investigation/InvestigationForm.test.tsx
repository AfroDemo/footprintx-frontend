import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi, beforeEach } from 'vitest'
import React from 'react'
import { InvestigationForm } from '@/components/investigation/InvestigationForm'
import type { Investigation } from '@/types'

// Mutable config for settings mock
let mockDefaultConnectors: string[] = ['github', 'bluesky']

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
      defaultSelectedConnectors: mockDefaultConnectors,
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

function renderForm() {
  return render(
    <MemoryRouter>
      <InvestigationForm
        initialType="username"
        initialValue="testuser"
        onComplete={vi.fn()}
      />
    </MemoryRouter>,
  )
}

function setMockConnectors(connectors: string[]) {
  mockDefaultConnectors = connectors
}

describe('InvestigationForm notification wording', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockPushToast.mockClear()
    setMockConnectors(['github', 'bluesky'])
  })

  it('shows "Investigation complete" for fully successful investigations', async () => {
    const investigation = makeInvestigation({
      status: 'completed',
      connectorsFailed: 0,
    })
    mockCreateInvestigation.mockResolvedValue(investigation)

    const { container } = renderForm()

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

    const { container } = renderForm()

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

    const { container } = renderForm()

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
})

describe('InvestigationForm connector info', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    setMockConnectors(['github', 'bluesky'])
  })

  it('shows default connector count and link to settings', () => {
    renderForm()

    expect(screen.getByText(/Using 2 default connectors/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Manage in Settings/i })).toBeInTheDocument()
  })

  it('uses defaultSelectedConnectors from settings when submitting', async () => {
    mockCreateInvestigation.mockResolvedValue(
      makeInvestigation({
        status: 'completed',
        connectorsFailed: 0,
      }),
    )

    const { container } = renderForm()

    const valueInput = screen.getByPlaceholderText(/novasec/i)
    fireEvent.change(valueInput, { target: { value: 'testuser' } })
    const checkbox = screen.getByRole('checkbox', {
      name: /authorisation declaration/i,
    })
    fireEvent.click(checkbox)
    submitForm(container)

    await new Promise((resolve) => setTimeout(resolve, 50))

    expect(mockCreateInvestigation).toHaveBeenCalled()
    const callArgs = mockCreateInvestigation.mock.calls[0][0]
    expect(callArgs.connectors).toEqual(['github', 'bluesky'])
  })

  it('shows custom connector count when more defaults are configured', () => {
    setMockConnectors(['github', 'bluesky', 'mastodon', 'keybase'])
    renderForm()

    expect(screen.getByText(/Using 4 default connectors/)).toBeInTheDocument()
  })

  it('uses custom default connectors from settings when submitting', async () => {
    mockCreateInvestigation.mockResolvedValue(
      makeInvestigation({
        status: 'completed',
        connectorsFailed: 0,
      }),
    )

    setMockConnectors(['github', 'bluesky', 'mastodon', 'keybase'])
    const { container } = renderForm()

    const valueInput = screen.getByPlaceholderText(/novasec/i)
    fireEvent.change(valueInput, { target: { value: 'testuser' } })
    const checkbox = screen.getByRole('checkbox', {
      name: /authorisation declaration/i,
    })
    fireEvent.click(checkbox)
    submitForm(container)

    await new Promise((resolve) => setTimeout(resolve, 50))

    expect(mockCreateInvestigation).toHaveBeenCalled()
    const callArgs = mockCreateInvestigation.mock.calls[0][0]
    expect(callArgs.connectors).toEqual(['github', 'bluesky', 'mastodon', 'keybase'])
  })
})