import { describe, expect, it } from 'vitest'
import type { Offering } from '../../api'
import { searchOfferings } from './searchOfferings'

const offering = (name: string, active = true): Offering => ({ id: name, templeId: 't', name, price: 10, active })
const catalogue = [offering('Pushpanjali'), offering('Archana'), offering('Shatru Samhara Pushpanjali'), offering('Thrimadhuram', false)]

describe('searchOfferings', () => {
  it('matches part of the name, ignoring case and surrounding spaces', () => {
    expect(searchOfferings(catalogue, '  PUSH ').map((o) => o.name)).toEqual(['Pushpanjali', 'Shatru Samhara Pushpanjali'])
  })

  it('returns every bookable offering for an empty query', () => {
    expect(searchOfferings(catalogue, '')).toHaveLength(3)
  })

  it('never returns inactive offerings, even on an exact match', () => {
    expect(searchOfferings(catalogue, 'Thrimadhuram')).toEqual([])
  })
})
