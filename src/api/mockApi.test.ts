import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, createMockApi, failureRateFromEnv, type CreateOrderRequest, type MockApiOptions } from '.'
import { createSeedData, SEED_ORDER_COUNT } from './seed'

const NOW = new Date(2026, 11, 21, 10, 0, 0)
const TODAY = '2026-12-21'

function testApi(options: MockApiOptions = {}) {
  return createMockApi({ minDelayMs: 0, maxDelayMs: 0, failureRate: 0, now: () => NOW, ...options })
}

function validRequest(overrides: Partial<CreateOrderRequest> = {}): CreateOrderRequest {
  return {
    templeId: 'ettumanoor',
    devoteeName: 'Lakshmi Nair',
    phone: '9876543210',
    nakshatra: 'Rohini',
    offeringDate: TODAY,
    lines: [
      { offeringId: 'ettumanoor-pushpanjali', quantity: 2 },
      { offeringId: 'ettumanoor-archana', quantity: 1 },
    ],
    ...overrides,
  }
}

afterEach(() => {
  vi.useRealTimers()
})

describe('network simulation', () => {
  it('resolves only after the random 200–1000 ms delay', async () => {
    vi.useFakeTimers()
    // first random() picks the delay (0.5 → 600 ms), second decides failure (0.5 ≥ 0.1 → success)
    const api = createMockApi({ random: () => 0.5, now: () => NOW })
    let settled = false
    const call = api.getTemples().then(() => (settled = true))

    await vi.advanceTimersByTimeAsync(599)
    expect(settled).toBe(false)
    await vi.advanceTimersByTimeAsync(1)
    await call
    expect(settled).toBe(true)
  })

  it('keeps the delay within 200–1000 ms at the extremes of random()', async () => {
    vi.useFakeTimers()
    // random() = 0.99 → 200 + 0.99 × 800 = 992 ms
    const slow = createMockApi({ random: () => 0.99, now: () => NOW })
    let slowDone = false
    void slow.getTemples().then(() => (slowDone = true))
    await vi.advanceTimersByTimeAsync(991)
    expect(slowDone).toBe(false)
    await vi.advanceTimersByTimeAsync(1)
    expect(slowDone).toBe(true)

    // random() = 0.1 → 200 + 0.1 × 800 = 280 ms
    const fast = createMockApi({ random: () => 0.1, now: () => NOW })
    let fastDone = false
    void fast.getTemples().then(() => (fastDone = true))
    await vi.advanceTimersByTimeAsync(279)
    expect(fastDone).toBe(false)
    await vi.advanceTimersByTimeAsync(1)
    expect(fastDone).toBe(true)
  })

  it('fails at the default 10% rate', async () => {
    const failing = createMockApi({ minDelayMs: 0, maxDelayMs: 0, random: () => 0.09, now: () => NOW })
    await expect(failing.getTemples()).rejects.toMatchObject({ name: 'ApiError', code: 'NETWORK' })

    const passing = createMockApi({ minDelayMs: 0, maxDelayMs: 0, random: () => 0.1, now: () => NOW })
    await expect(passing.getTemples()).resolves.toHaveLength(3)
  })

  it('uses a configurable failure rate', async () => {
    const api = testApi({ failureRate: 1 })
    await expect(api.getOrders()).rejects.toBeInstanceOf(ApiError)
  })

  it('changes nothing when a call fails', async () => {
    let fail = true
    const api = testApi({ failureRate: 0.5, random: () => (fail ? 0 : 0.9) })
    await expect(api.createOrder(validRequest())).rejects.toMatchObject({ code: 'NETWORK' })
    fail = false
    const page = await api.getOrders({ pageSize: 100 })
    expect(page.total).toBe(SEED_ORDER_COUNT)
  })

  it('returns copies, so callers cannot change stored data', async () => {
    const api = testApi()
    const temples = await api.getTemples()
    temples[0]!.name = 'Changed'
    expect((await api.getTemples())[0]!.name).not.toBe('Changed')
  })
})

describe('failureRateFromEnv', () => {
  it('accepts rates between 0 and 1', () => {
    expect(failureRateFromEnv('0')).toBe(0)
    expect(failureRateFromEnv('0.25')).toBe(0.25)
    expect(failureRateFromEnv('1')).toBe(1)
  })

  it('ignores missing or invalid values', () => {
    expect(failureRateFromEnv(undefined)).toBeUndefined()
    expect(failureRateFromEnv('')).toBeUndefined()
    expect(failureRateFromEnv('abc')).toBeUndefined()
    expect(failureRateFromEnv('1.5')).toBeUndefined()
    expect(failureRateFromEnv('-0.1')).toBeUndefined()
  })
})

describe('seed data', () => {
  const seed = createSeedData(NOW)

  it('has at least 2 temples with 8–10 offerings each, active and inactive', () => {
    expect(seed.temples.length).toBeGreaterThanOrEqual(2)
    for (const temple of seed.temples) {
      const offerings = seed.offerings.filter((o) => o.templeId === temple.id)
      expect(offerings.length).toBeGreaterThanOrEqual(8)
      expect(offerings.length).toBeLessThanOrEqual(10)
      expect(offerings.some((o) => !o.active)).toBe(true)
    }
  })

  it('prices Pushpanjali at ₹30 and Archana at ₹50 at Ettumanoor', () => {
    const byName = (name: string) => seed.offerings.find((o) => o.templeId === 'ettumanoor' && o.name === name)
    expect(byName('Pushpanjali')).toMatchObject({ price: 30, active: true })
    expect(byName('Archana')).toMatchObject({ price: 50, active: true })
  })

  it('has 50 orders whose totals match their lines', () => {
    expect(seed.orders).toHaveLength(50)
    for (const order of seed.orders) {
      expect(order.lines.length).toBeGreaterThan(0)
      expect(order.total).toBe(order.lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0))
      expect(order.phone).toMatch(/^9\d{9}$/)
    }
  })

  it('marks past orders completed or cancelled, never confirmed', () => {
    for (const order of seed.orders.filter((o) => o.offeringDate < TODAY)) {
      expect(order.status).not.toBe('confirmed')
    }
  })

  it('is the same on every load', () => {
    expect(createSeedData(NOW)).toEqual(seed)
  })
})

describe('getTemples / getOfferings', () => {
  it('lists temples and a temple’s offerings', async () => {
    const api = testApi()
    const temples = await api.getTemples()
    expect(temples.map((t) => t.id)).toEqual(['ettumanoor', 'vaikom', 'ambalappuzha'])
    const offerings = await api.getOfferings('vaikom')
    expect(offerings.every((o) => o.templeId === 'vaikom')).toBe(true)
  })

  it('rejects an unknown temple', async () => {
    await expect(testApi().getOfferings('nowhere')).rejects.toMatchObject({ code: 'NOT_FOUND' })
  })
})

describe('createOrder', () => {
  it('places an order, prices it from the catalogue and assigns the next number', async () => {
    const api = testApi()
    const order = await api.createOrder(validRequest({ devoteeName: '  Lakshmi Nair  ' }))
    expect(order).toMatchObject({
      id: 'VZ-1051',
      devoteeName: 'Lakshmi Nair',
      status: 'confirmed',
      total: 110,
      createdAt: NOW.toISOString(),
    })
    expect(order.lines).toEqual([
      { offeringId: 'ettumanoor-pushpanjali', offeringName: 'Pushpanjali', unitPrice: 30, quantity: 2 },
      { offeringId: 'ettumanoor-archana', offeringName: 'Archana', unitPrice: 50, quantity: 1 },
    ])
    expect((await api.createOrder(validRequest())).id).toBe('VZ-1052')
    const found = await api.getOrders({ phone: '9876543210' })
    expect(found.items.map((o) => o.id)).toContain('VZ-1051')
  })

  it.each([
    ['an unknown temple', { templeId: 'nowhere' }, 'NOT_FOUND'],
    ['a blank name', { devoteeName: '   ' }, 'VALIDATION'],
    ['an invalid phone', { phone: '12345' }, 'VALIDATION'],
    ['an unknown birth star', { nakshatra: 'Pluto' }, 'VALIDATION'],
    ['a past date', { offeringDate: '2026-12-20' }, 'VALIDATION'],
    ['a malformed date', { offeringDate: '21/12/2026' }, 'VALIDATION'],
    ['no offerings', { lines: [] }, 'VALIDATION'],
    ['an inactive offering', { lines: [{ offeringId: 'ettumanoor-thrimadhuram', quantity: 1 }] }, 'VALIDATION'],
    ['another temple’s offering', { lines: [{ offeringId: 'vaikom-archana', quantity: 1 }] }, 'VALIDATION'],
    ['a zero quantity', { lines: [{ offeringId: 'ettumanoor-archana', quantity: 0 }] }, 'VALIDATION'],
    ['a fractional quantity', { lines: [{ offeringId: 'ettumanoor-archana', quantity: 1.5 }] }, 'VALIDATION'],
  ] satisfies [string, Partial<CreateOrderRequest>, string][])('rejects %s', async (_label, overrides, code) => {
    await expect(testApi().createOrder(validRequest(overrides))).rejects.toMatchObject({ code })
  })
})

describe('getOrders', () => {
  it('pages results 10 at a time, newest offering date first', async () => {
    const page = await testApi().getOrders()
    expect(page).toMatchObject({ total: 50, page: 1, pageSize: 10 })
    expect(page.items).toHaveLength(10)
    const dates = page.items.map((o) => o.offeringDate)
    expect([...dates].sort().reverse()).toEqual(dates)
  })

  it('clamps the page to the available range', async () => {
    const api = testApi()
    expect((await api.getOrders({ page: 99 })).page).toBe(5)
    expect((await api.getOrders({ page: 0 })).page).toBe(1)
    expect((await api.getOrders({ status: 'confirmed', phone: '0000000000000' })).page).toBe(1)
  })

  it('filters by status, offering date and phone digits', async () => {
    const api = testApi()
    const seed = createSeedData(NOW)
    const sample = seed.orders[0]!

    const cancelled = await api.getOrders({ status: 'cancelled', pageSize: 100 })
    expect(cancelled.total).toBe(seed.orders.filter((o) => o.status === 'cancelled').length)
    expect(cancelled.items.every((o) => o.status === 'cancelled')).toBe(true)

    const onDate = await api.getOrders({ date: sample.offeringDate, pageSize: 100 })
    expect(onDate.items.length).toBeGreaterThan(0)
    expect(onDate.items.every((o) => o.offeringDate === sample.offeringDate)).toBe(true)

    const byPhone = await api.getOrders({ phone: ` ${sample.phone.slice(0, 5)}-${sample.phone.slice(5)} ` })
    expect(byPhone.items.map((o) => o.id)).toContain(sample.id)
  })
})

describe('cancelOrder', () => {
  it('cancels a confirmed order once', async () => {
    const api = testApi()
    const order = await api.createOrder(validRequest())
    await expect(api.cancelOrder(order.id)).resolves.toMatchObject({ id: order.id, status: 'cancelled' })
    await expect(api.cancelOrder(order.id)).rejects.toMatchObject({ code: 'CONFLICT' })
  })

  it('rejects an unknown order', async () => {
    await expect(testApi().cancelOrder('VZ-0')).rejects.toMatchObject({ code: 'NOT_FOUND' })
  })
})
