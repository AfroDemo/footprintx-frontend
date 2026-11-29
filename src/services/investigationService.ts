/**
 * Investigation service — real HTTP client for the FastAPI backend.
 *
 * Replaces the mock/simulated investigation service from Checkpoint 1.
 * All calls go to the backend API; no synthetic data is generated here.
 */

import type {
  Investigation,
  InvestigationDepth,
  IdentifierType,
} from '@/types'

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000'

export interface InvestigationProgress {
  stageIndex: number
  totalStages: number
  label: string
  detail: string
  progress: number
}

export interface CreateInvestigationRequest {
  type: IdentifierType
  value: string
  depth: InvestigationDepth
}

export interface InvestigationResponse {
  investigation: Investigation
}

export interface ConnectorsResponse {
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
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
    ...options,
  })
  if (!res.ok) {
    const detail = await res.text()
    throw new Error(`API error ${res.status}: ${detail}`)
  }
  return (await res.json()) as T
}

export async function createInvestigation(
  payload: CreateInvestigationRequest,
): Promise<Investigation> {
  const res = await request<InvestigationResponse>('/api/v1/investigations', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
  return res.investigation
}

export async function listInvestigations(): Promise<Investigation[]> {
  return request<Investigation[]>('/api/v1/investigations')
}

export async function getInvestigation(id: string): Promise<Investigation> {
  return request<Investigation>(`/api/v1/investigations/${id}`)
}

export async function exportInvestigation(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/api/v1/investigations/${id}/export`)
  if (!res.ok) {
    const detail = await res.text()
    throw new Error(`Export error ${res.status}: ${detail}`)
  }
  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `${id}-report.json`
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

export async function listConnectors(): Promise<ConnectorsResponse[]> {
  return request<ConnectorsResponse[]>('/api/v1/connectors')
}
