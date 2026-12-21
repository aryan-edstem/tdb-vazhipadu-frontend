import { NAKSHATRAS } from '../domain/nakshatras'
import { addDays, toIsoDate } from '../lib/dates'
import type { Offering, Order, OrderLine, OrderStatus, Temple } from './types'

export interface SeedData {
  temples: Temple[]
  offerings: Offering[]
  orders: Order[]
}

export const SEED_ORDER_COUNT = 50
export const FIRST_ORDER_NUMBER = 1001

const TEMPLES: Temple[] = [
  { id: 'ettumanoor', name: 'Ettumanoor Mahadeva Temple', location: 'Ettumanoor, Kottayam' },
  { id: 'vaikom', name: 'Vaikom Mahadeva Temple', location: 'Vaikom, Kottayam' },
  { id: 'ambalappuzha', name: 'Ambalappuzha Sree Krishna Temple', location: 'Ambalappuzha, Alappuzha' },
]

// [name, price in rupees, active]
const CATALOGUE: Record<string, [string, number, boolean][]> = {
  ettumanoor: [
    ['Pushpanjali', 30, true],
    ['Archana', 50, true],
    ['Neyvilakku', 20, true],
    ['Palpayasam', 120, true],
    ['Ganapathi Homam', 300, true],
    ['Mrityunjaya Homam', 500, true],
    ['Dhara', 100, true],
    ['Rudrabhishekam', 400, true],
    ['Bhagavathi Seva', 250, false],
    ['Thrimadhuram', 60, false],
  ],
  vaikom: [
    ['Pushpanjali', 25, true],
    ['Archana', 40, true],
    ['Ksheeradhara', 150, true],
    ['Neyvilakku', 20, true],
    ['Vedi Vazhipadu', 10, true],
    ['Ganapathi Homam', 250, true],
    ['Shatru Samhara Pushpanjali', 60, true],
    ['Kalabhabhishekam', 1000, true],
    ['Udayasthamana Pooja', 5000, false],
  ],
  ambalappuzha: [
    ['Palpayasam', 200, true],
    ['Pushpanjali', 30, true],
    ['Archana', 50, true],
    ['Thrimadhuram', 70, true],
    ['Neyvilakku', 20, true],
    ['Vishnu Sahasranama Archana', 100, true],
    ['Choroonu', 300, true],
    ['Thulabharam', 1500, false],
  ],
}

const DEVOTEES = [
  'Anil Kumar', 'Lakshmi Nair', 'Sreeja Menon', 'Rajesh Pillai', 'Divya Varma', 'Hari Krishnan',
  'Meera Das', 'Suresh Babu', 'Anjali Thomas', 'Gopika Unni', 'Vishnu Prasad', 'Radha Devi',
]

function slug(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-')
}

/** Small deterministic PRNG (mulberry32), so the seed is the same on every load. */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function pick<T>(items: readonly T[], random: () => number): T {
  return items[Math.floor(random() * items.length)] as T
}

function intBetween(min: number, max: number, random: () => number): number {
  return min + Math.floor(random() * (max - min + 1))
}

/**
 * Builds the in-memory seed: 3 temples with 8–10 offerings each, and 50 orders spread
 * over the 20 days either side of `today`. Deterministic for a given `today`.
 */
export function createSeedData(today: Date = new Date()): SeedData {
  const random = seededRandom(20261221)

  const offerings: Offering[] = TEMPLES.flatMap((temple) =>
    (CATALOGUE[temple.id] ?? []).map(([name, price, active]) => ({
      id: `${temple.id}-${slug(name)}`,
      templeId: temple.id,
      name,
      price,
      active,
    })),
  )

  const todayIso = toIsoDate(today)
  const orders: Order[] = []
  for (let i = 0; i < SEED_ORDER_COUNT; i++) {
    const temple = pick(TEMPLES, random)
    const bookable = offerings.filter((o) => o.templeId === temple.id && o.active)
    const lineCount = intBetween(1, 3, random)
    const lines: OrderLine[] = []
    for (let n = 0; n < lineCount; n++) {
      const offering = pick(bookable, random)
      if (lines.some((l) => l.offeringId === offering.id)) continue
      lines.push({
        offeringId: offering.id,
        offeringName: offering.name,
        unitPrice: offering.price,
        quantity: intBetween(1, 3, random),
      })
    }

    const offeringDate = addDays(today, intBetween(-20, 20, random))
    const offeringIso = toIsoDate(offeringDate)
    const createdAt = addDays(offeringDate, -intBetween(1, 10, random))
    const cancelled = random() < 0.15
    const status: OrderStatus = cancelled ? 'cancelled' : offeringIso < todayIso ? 'completed' : 'confirmed'

    orders.push({
      id: `VZ-${FIRST_ORDER_NUMBER + i}`,
      templeId: temple.id,
      devoteeName: pick(DEVOTEES, random),
      phone: `9${String(intBetween(0, 999_999_999, random)).padStart(9, '0')}`,
      nakshatra: pick(NAKSHATRAS, random),
      offeringDate: offeringIso,
      lines,
      total: lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0),
      status,
      createdAt: createdAt.toISOString(),
    })
  }

  return { temples: TEMPLES.map((t) => ({ ...t })), offerings, orders }
}
