import type { Offering } from '../../api'

/** Offerings that can be booked and whose name contains `query` (case-insensitive, trimmed). */
export function searchOfferings(offerings: Offering[], query: string): Offering[] {
  const needle = query.trim().toLocaleLowerCase()
  return offerings.filter((o) => o.active && o.name.toLocaleLowerCase().includes(needle))
}
