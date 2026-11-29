import type { Identifier, IdentifierType } from '@/types'
import { identifierTypeLabel } from './format'

export interface ValidationResult {
  valid: boolean
  normalized: string
  error: string | null
}

const USERNAME_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9._-]{1,31}$/
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/
const PHONE_PATTERN = /^\+?[0-9]{7,15}$/

export function normalizeIdentifier(type: IdentifierType, raw: string): string {
  const trimmed = raw.trim()
  switch (type) {
    case 'username':
      return trimmed.toLowerCase()
    case 'email':
      return trimmed.toLowerCase()
    case 'phone':
      return trimmed.replace(/[\s().-]/g, '')
  }
}

export function validateIdentifier(type: IdentifierType, raw: string): ValidationResult {
  const trimmed = raw.trim()
  const normalized = normalizeIdentifier(type, trimmed)

  if (!trimmed) {
    return { valid: false, normalized, error: `Enter a ${identifierTypeLabel(type).toLowerCase()} to investigate.` }
  }

  switch (type) {
    case 'username':
      if (trimmed.length < 2) {
        return { valid: false, normalized, error: 'Usernames must be at least 2 characters.' }
      }
      if (!USERNAME_PATTERN.test(trimmed)) {
        return {
          valid: false,
          normalized,
          error: 'Use 2–32 characters: letters, numbers, dots, hyphens or underscores. Must start with a letter or number.',
        }
      }
      return { valid: true, normalized, error: null }

    case 'email':
      if (!EMAIL_PATTERN.test(trimmed)) {
        return { valid: false, normalized, error: 'Enter a valid email address, for example analyst@example.org.' }
      }
      return { valid: true, normalized, error: null }

    case 'phone':
      if (!PHONE_PATTERN.test(normalized)) {
        return {
          valid: false,
          normalized,
          error: 'Enter 7–15 digits in international format, for example +33612345678.',
        }
      }
      return { valid: true, normalized, error: null }
  }
}

export function buildIdentifier(type: IdentifierType, raw: string): Identifier {
  return {
    type,
    value: raw.trim(),
    normalized: normalizeIdentifier(type, raw),
  }
}

export function describeIdentifier(type: IdentifierType, value: string): string {
  if (type === 'phone') {
    const digits = value.replace(/[^\d+]/g, '')
    if (digits.startsWith('+') && digits.length > 4) {
      return `${digits.slice(0, 3)} ${digits.slice(3, 5)} ${digits.slice(5)}`
    }
    return digits
  }
  return value
}
