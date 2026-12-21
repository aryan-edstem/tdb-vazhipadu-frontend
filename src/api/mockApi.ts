import { isNakshatra } from '../domain/nakshatras'
import { isPastIsoDate } from '../lib/dates'
import { createSeedData, FIRST_ORDER_NUMBER, type SeedData } from './seed'
import type { CreateOrderRequest, Order, OrdersQuery, Page, VazhipaduApi } from './types'

export type ApiErrorCode = 'NETWORK' | 'NOT_FOUND' | 'VALIDATION' | 'CONFLICT'

export class ApiError extends Error {
  readonly code: ApiErrorCode

  constructor(code: ApiErrorCode, message: string) {
    super(message)
    this.name = 'ApiError'
    this.code = code
  }
}

export interface MockApiOptions {
  /** Shortest simulated latency in ms (default 200). */
  minDelayMs?: number
  /** Longest simulated latency in ms (default 1000). */
  maxDelayMs?: number
  /** Share of calls that fail with a network error, 0–1 (default 0.1). */
  failureRate?: number
  /** Source of randomness for latency and failures (default Math.random). */
  random?: () => number
  /** Starting data (default: the generated seed). */
  seed?: SeedData
  /** Clock, used to reject offering dates in the past (default: now). */
  now?: () => Date
}

export const DEFAULT_PAGE_SIZE = 10

/**
 * An in-memory API that behaves like a network: every call is async, takes a random
 * 200–1000 ms, and fails at `failureRate`. A failed call changes nothing. Returned objects
 * are copies, so callers cannot mutate the store.
 */
export function createMockApi(options: MockApiOptions = {}): VazhipaduApi {
  const {
    minDelayMs = 200,
    maxDelayMs = 1000,
    failureRate = 0.1,
    random = Math.random,
    now = () => new Date(),
  } = options
  const db = structuredClone(options.seed ?? createSeedData(now()))
  let nextOrderNumber = FIRST_ORDER_NUMBER + db.orders.length

  function respond<T>(handler: () => T): Promise<T> {
    const delay = minDelayMs + random() * (maxDelayMs - minDelayMs)
    return new Promise<T>((resolve, reject) => {
      setTimeout(() => {
        if (random() < failureRate) {
          reject(new ApiError('NETWORK', 'Could not reach the server. Please try again.'))
          return
        }
        try {
          resolve(structuredClone(handler()))
        } catch (error) {
          reject(error)
        }
      }, delay)
    })
  }

  function findOrder(orderId: string): Order {
    const order = db.orders.find((o) => o.id === orderId)
    if (!order) throw new ApiError('NOT_FOUND', `Order ${orderId} was not found.`)
    return order
  }

  function placeOrder(request: CreateOrderRequest): Order {
    if (!db.temples.some((t) => t.id === request.templeId)) {
      throw new ApiError('NOT_FOUND', 'Temple was not found.')
    }
    if (!request.devoteeName.trim()) throw new ApiError('VALIDATION', 'Devotee name is required.')
    if (!/^[6-9]\d{9}$/.test(request.phone)) throw new ApiError('VALIDATION', 'Phone number is invalid.')
    if (!isNakshatra(request.nakshatra)) throw new ApiError('VALIDATION', 'Birth star is invalid.')
    if (!/^\d{4}-\d{2}-\d{2}$/.test(request.offeringDate) || isPastIsoDate(request.offeringDate, now())) {
      throw new ApiError('VALIDATION', 'Offering date must be today or later.')
    }
    if (request.lines.length === 0) throw new ApiError('VALIDATION', 'Add at least one offering.')

    const lines = request.lines.map(({ offeringId, quantity }) => {
      const offering = db.offerings.find((o) => o.id === offeringId && o.templeId === request.templeId)
      if (!offering || !offering.active) {
        throw new ApiError('VALIDATION', 'One of the offerings is not available for booking.')
      }
      if (!Number.isInteger(quantity) || quantity < 1) {
        throw new ApiError('VALIDATION', 'Quantity must be a whole number of at least 1.')
      }
      return { offeringId, offeringName: offering.name, unitPrice: offering.price, quantity }
    })

    const order: Order = {
      id: `VZ-${nextOrderNumber++}`,
      templeId: request.templeId,
      devoteeName: request.devoteeName.trim(),
      phone: request.phone,
      nakshatra: request.nakshatra,
      offeringDate: request.offeringDate,
      lines,
      total: lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0),
      status: 'confirmed',
      createdAt: now().toISOString(),
    }
    db.orders.push(order)
    return order
  }

  function listOrders(query: OrdersQuery): Page<Order> {
    const pageSize = Math.max(1, query.pageSize ?? DEFAULT_PAGE_SIZE)
    const phoneDigits = (query.phone ?? '').replace(/\D/g, '')
    const matches = db.orders
      .filter((o) => !query.status || o.status === query.status)
      .filter((o) => !query.date || o.offeringDate === query.date)
      .filter((o) => !phoneDigits || o.phone.includes(phoneDigits))
      .sort((a, b) => b.offeringDate.localeCompare(a.offeringDate) || b.id.localeCompare(a.id))
    const lastPage = Math.max(1, Math.ceil(matches.length / pageSize))
    const page = Math.min(Math.max(1, query.page ?? 1), lastPage)
    const start = (page - 1) * pageSize
    return { items: matches.slice(start, start + pageSize), total: matches.length, page, pageSize }
  }

  return {
    getTemples: () => respond(() => db.temples),
    getOfferings: (templeId) =>
      respond(() => {
        if (!db.temples.some((t) => t.id === templeId)) throw new ApiError('NOT_FOUND', 'Temple was not found.')
        return db.offerings.filter((o) => o.templeId === templeId)
      }),
    createOrder: (request) => respond(() => placeOrder(request)),
    getOrders: (query = {}) => respond(() => listOrders(query)),
    cancelOrder: (orderId) =>
      respond(() => {
        const order = findOrder(orderId)
        if (order.status !== 'confirmed') {
          throw new ApiError('CONFLICT', `Order ${orderId} is ${order.status} and cannot be cancelled.`)
        }
        order.status = 'cancelled'
        return order
      }),
  }
}
