import { describe, expect, it } from 'vitest'
import { isNakshatra, NAKSHATRAS } from './nakshatras'

describe('nakshatras', () => {
  it('lists the 27 birth stars once each', () => {
    expect(NAKSHATRAS).toHaveLength(27)
    expect(new Set(NAKSHATRAS).size).toBe(27)
  })

  it('recognises only listed stars', () => {
    expect(isNakshatra('Revathi')).toBe(true)
    expect(isNakshatra('revathi')).toBe(false)
  })
})
