/** Formats a Date as YYYY-MM-DD in the local time zone. */
export function toIsoDate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** Returns a new Date `days` days after `date` (negative for before). */
export function addDays(date: Date, days: number): Date {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

/** True when the YYYY-MM-DD string is before today's local date. */
export function isPastIsoDate(isoDate: string, now: Date = new Date()): boolean {
  return isoDate < toIsoDate(now)
}
