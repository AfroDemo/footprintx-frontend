import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi, beforeEach } from 'vitest'
import React from 'react'
import { InvestigationForm } from '@/components/investigation/InvestigationForm'
import type { Investigation } from '@/types'

// Mutable config for settings mock
let mockDefaultConnectors: string[] = ['github', 'bluesky']
let mockEnabledConnectors: string[] = ['github', 'reddit', 'mastodon', 'bluesky', 'hackernews', 'npm', 'keybase', 'gravatar']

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
      enabledConnectors: mockEnabledConnectors,
    },
    updateSettings: vi.fn(),
    toggleConnector: vi.fn(),
    toggleConnectorEnabled: vi.fn(),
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

function setMockDefaultConnectors(connectors: string[]) {
  mockDefaultConnectors = connectors
}

function setMockEnabledConnectors(connectors: string[]) {
  mockEnabledConnectors = connectors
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

describe('InvestigationForm notification wording', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockPushToast.mockClear()
    setMockDefaultConnectors(['github', 'bluesky'])
    setMockEnabledConnectors(['github', 'reddit', 'mastodon', 'bluesky', 'hackernews', 'npm', 'keybase', 'gravatar'])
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
    setMockDefaultConnectors(['github', 'bluesky'])
    setMockEnabledConnectors(['github', 'reddit', 'mastodon', 'bluesky', 'hackernews', 'npm', 'keybase', 'gravatar'])
  })

  it('shows active connector count and link to settings', () => {
    renderForm()

    // Active connectors = defaultSelectedConnectors filtered by enabledConnectors
    expect(screen.getByText(/Using 2 connectors/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Manage in Settings/i })).toBeInTheDocument()
  })

  it('uses active connectors (filtered by enabled) when submitting', async () => {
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

  it('shows custom connector count when more defaults are configured and enabled', () => {
    setMockDefaultConnectors(['github', 'bluesky', 'mastodon', 'keybase'])
    renderForm()

    expect(screen.getByText(/Using 4 connectors/)).toBeInTheDocument()
  })

  it('uses custom active connectors from settings when submitting', async () => {
    mockCreateInvestigation.mockResolvedValue(
      makeInvestigation({
        status: 'completed',
        connectorsFailed: 0,
      }),
    )

    setMockDefaultConnectors(['github', 'bluesky', 'mastodon', 'keybase'])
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

  it('excludes disabled connectors from active list', () => {
    setMockEnabledConnectors(['github', 'reddit', 'bluesky', 'hackernews', 'npm', 'keybase', 'gravatar']) // mastodon disabled
    setMockDefaultConnectors(['github', 'bluesky', 'mastodon'])
    renderForm()

    // Only github and bluesky are both default AND enabled
    expect(screen.getByText(/Using 2 connectors/)).toBeInTheDocument()
  })

  it('excludes disabled connectors from submission payload', async () => {
    mockCreateInvestigation.mockResolvedValue(
      makeInvestigation({
        status: 'completed',
        connectorsFailed: 0,
      }),
    )

    setMockEnabledConnectors(['github', 'reddit', 'bluesky', 'hackernews', 'npm', 'keybase', 'gravatar']) // mastodon disabled
    setMockDefaultConnectors(['github', 'bluesky', 'mastodon'])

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
    expect(callArgs.connectors).not.toContain('mastodon')
  })

  it('blocks submission when no active connectors', () => {
    setMockEnabledConnectors([]) // all disabled
    setMockDefaultConnectors(['github', 'bluesky'])
    renderForm()

    const valueInput = screen.getByPlaceholderText(/novasec/i)
    fireEvent.change(valueInput, { target: { value: 'testuser' } })
    const checkbox = screen.getByRole('checkbox', {
      name: /authorisation declaration/i,
    })
    fireEvent.click(checkbox)
    submitForm(screen.getByRole('button', { name: /Start investigation/i }).closest('form')!)

    expect(screen.getByText(/No active connectors/)).toBeInTheDocument()
    expect(mockCreateInvestigation).not.toHaveBeenCalled()
  })
})