import type { ActivityPoint, InvestigationListItem } from '@/types'

/**
 * Builds a rolling activity series from retained investigations. The window
 * ends on the most recent investigation date so the seeded demonstration data
 * remains visible regardless of when the build is reviewed.
 *
 * Profiles are counted using the authoritative `foundCount` (discovered
 * profiles only — discoveryStatus === 'found'), not total connector outcomes.
 */
export function buildActivitySeries(
  investigations: InvestigationListItem[],
  days = 14,
): ActivityPoint[] {
  const timestamps = investigations.map(
    (investigation) => new Date(investigation.createdAt).getTime(),
  )
  const end = new Date(timestamps.length > 0 ? Math.max(...timestamps) : Date.now())
  end.setUTCHours(0, 0, 0, 0)

  const points: ActivityPoint[] = []

  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const date = new Date(end)
    date.setUTCDate(date.getUTCDate() - offset)
    const key = date.toISOString().slice(0, 10)
    const dayInvestigations = investigations.filter(
      (investigation) => investigation.createdAt.slice(0, 10) === key,
    )

    points.push({
      date: key,
      investigations: dayInvestigations.length,
      profiles: dayInvestigations.reduce((sum, investigation) => sum + investigation.foundCount, 0),
    })
  }

  return points
}
