import { describe, expect, it } from 'vitest'
import { formatIsoDate, formatRupees } from './format'

describe('formatRupees', () => {
  it('formats whole rupees with the rupee sign and Indian grouping', () => {
    expect(formatRupees(110)).toBe('₹110')
    expect(formatRupees(150000)).toBe('₹1,50,000')
  })
})

describe('formatIsoDate', () => {
  it('formats a YYYY-MM-DD date for display', () => {
    expect(formatIsoDate('2026-12-21')).toBe('21 Dec 2026')
  })
})
