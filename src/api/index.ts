import { createMockApi } from './mockApi'

export { ApiContext, useApi } from './ApiContext'
export { ApiError, createMockApi, DEFAULT_PAGE_SIZE, type ApiErrorCode, type MockApiOptions } from './mockApi'
export type * from './types'

/** Reads VITE_MOCK_FAILURE_RATE (0–1); anything else falls back to the default 10%. */
export function failureRateFromEnv(value: string | undefined): number | undefined {
  const rate = Number(value)
  return value !== undefined && value !== '' && rate >= 0 && rate <= 1 ? rate : undefined
}

/** The app's single mock API instance. */
export const api = createMockApi({ failureRate: failureRateFromEnv(import.meta.env.VITE_MOCK_FAILURE_RATE) })
