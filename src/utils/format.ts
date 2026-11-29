import type { ConfidenceLevel, IdentifierType } from '@/types'

const dateTimeFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: 'UTC',
})

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

const timeFormatter = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: 'UTC',
})

export function formatDateTime(iso: string): string {
  return `${dateTimeFormatter.format(new Date(iso))} UTC`
}

export function formatDate(iso: string): string {
  return dateFormatter.format(new Date(iso))
}

export function formatTime(iso: string): string {
  return `${timeFormatter.format(new Date(iso))} UTC`
}

export function formatRelativeTime(iso: string, now: Date = new Date()): string {
  const target = new Date(iso).getTime()
  const diff = now.getTime() - target
  const minute = 60_000
  const hour = 60 * minute
  const day = 24 * hour

  if (diff < 0) return 'scheduled'
  if (diff < minute) return 'just now'
  if (diff < hour) {
    const minutes = Math.floor(diff / minute)
    return `${minutes}m ago`
  }
  if (diff < day) {
    const hours = Math.floor(diff / hour)
    return `${hours}h ago`
  }
  if (diff < 7 * day) {
    const days = Math.floor(diff / day)
    return `${days}d ago`
  }
  return formatDate(iso)
}

export function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms} ms`
  const seconds = ms / 1000
  if (seconds < 60) return `${seconds.toFixed(seconds < 10 ? 1 : 0)} s`
  const minutes = Math.floor(seconds / 60)
  const remainder = Math.round(seconds % 60)
  return `${minutes}m ${remainder}s`
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-GB').format(value)
}

export function formatPercent(value: number): string {
  return `${Math.round(value)}%`
}

export function confidenceLevel(score: number): ConfidenceLevel {
  if (score >= 80) return 'high'
  if (score >= 55) return 'medium'
  return 'low'
}

export function pluralize(count: number, singular: string, plural?: string): string {
  return count === 1 ? singular : (plural ?? `${singular}s`)
}

export function identifierTypeLabel(type: IdentifierType): string {
  switch (type) {
    case 'username':
      return 'Username'
    case 'email':
      return 'Email address'
    case 'phone':
      return 'Phone number'
  }
}
