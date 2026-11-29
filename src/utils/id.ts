import type { Investigation } from '@/types'

export function nextInvestigationId(investigations: Investigation[], date: Date = new Date()): string {
  const year = date.getUTCFullYear()
  const sequence = investigations
    .map((investigation) => Number(investigation.id.split('-')[2]))
    .filter((value) => Number.isFinite(value))
  const next = (sequence.length === 0 ? 148 : Math.max(...sequence)) + 1
  return `FX-${year}-${String(next).padStart(4, '0')}`
}
