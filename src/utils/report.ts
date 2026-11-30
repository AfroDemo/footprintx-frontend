import type { Investigation } from '@/types'

export function reportIdFor(investigation: Pick<Investigation, 'id'>): string {
  return investigation.id.replace('FX-', 'RPT-')
}
