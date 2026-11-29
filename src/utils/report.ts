import type { Investigation } from '@/types'

export function reportIdFor(investigation: Investigation): string {
  return investigation.id.replace('FX-', 'RPT-')
}
