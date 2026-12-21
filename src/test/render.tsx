import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, type RenderOptions } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { ApiContext, createMockApi, type MockApiOptions, type VazhipaduApi } from '../api'

/** A mock API with no latency and no random failures, for deterministic tests. */
export function createTestApi(options: MockApiOptions = {}): VazhipaduApi {
  return createMockApi({ minDelayMs: 0, maxDelayMs: 0, failureRate: 0, ...options })
}

interface ProviderOptions extends Omit<RenderOptions, 'wrapper'> {
  api?: VazhipaduApi
  /** Initial URL, e.g. "/orders?status=confirmed&page=2". */
  route?: string
}

/** Renders `ui` with the API, React Query and a router, and returns a user-event instance. */
export function renderWithProviders(ui: ReactElement, { api = createTestApi(), route = '/', ...options }: ProviderOptions = {}) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { retry: false } },
  })
  const user = userEvent.setup()
  const result = render(
    <ApiContext value={api}>
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
      </QueryClientProvider>
    </ApiContext>,
    options,
  )
  return { ...result, user, api, queryClient }
}
