import { describe, expect, it } from 'vitest'
import { addDays, isPastIsoDate, toIsoDate } from './dates'

describe('dates', () => {
  const now = new Date(2026, 11, 21, 23, 30)

  it('formats a local date as YYYY-MM-DD', () => {
    expect(toIsoDate(new Date(2026, 0, 5))).toBe('2026-01-05')
  })

  it('adds and subtracts days across month boundaries', () => {
    expect(toIsoDate(addDays(new Date(2026, 11, 30), 3))).toBe('2027-01-02')
    expect(toIsoDate(addDays(new Date(2026, 2, 1), -1))).toBe('2026-02-28')
  })

  it('treats only dates before today as past', () => {
    expect(isPastIsoDate('2026-12-20', now)).toBe(true)
    expect(isPastIsoDate('2026-12-21', now)).toBe(false)
    expect(isPastIsoDate('2026-12-22', now)).toBe(false)
  })

  it('defaults to the current date', () => {
    expect(isPastIsoDate('2000-01-01')).toBe(true)
  })
})
