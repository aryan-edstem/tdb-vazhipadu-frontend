export interface Temple {
  id: string
  name: string
  location: string
}

export interface Offering {
  id: string
  templeId: string
  name: string
  /** Price in whole rupees. */
  price: number
  /** Inactive offerings exist in the catalogue but cannot be booked. */
  active: boolean
}

export type OrderStatus = 'confirmed' | 'completed' | 'cancelled'

export interface OrderLine {
  offeringId: string
  offeringName: string
  /** Unit price in whole rupees at the time of booking. */
  unitPrice: number
  quantity: number
}

export interface Order {
  /** Human-readable order number, e.g. "VZ-1051". */
  id: string
  templeId: string
  devoteeName: string
  phone: string
  nakshatra: string
  /** Date the offering is performed, as YYYY-MM-DD. */
  offeringDate: string
  lines: OrderLine[]
  /** Order total in whole rupees. */
  total: number
  status: OrderStatus
  /** When the order was placed, as an ISO timestamp. */
  createdAt: string
}

export interface CreateOrderRequest {
  templeId: string
  devoteeName: string
  phone: string
  nakshatra: string
  offeringDate: string
  lines: { offeringId: string; quantity: number }[]
}

export interface OrdersQuery {
  status?: OrderStatus
  /** Offering date to match exactly, as YYYY-MM-DD. */
  date?: string
  /** Digits to look for anywhere in the phone number. */
  phone?: string
  /** 1-based page number. */
  page?: number
  pageSize?: number
}

export interface Page<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

export interface VazhipaduApi {
  getTemples(): Promise<Temple[]>
  getOfferings(templeId: string): Promise<Offering[]>
  createOrder(request: CreateOrderRequest): Promise<Order>
  getOrders(query?: OrdersQuery): Promise<Page<Order>>
  cancelOrder(orderId: string): Promise<Order>
}
