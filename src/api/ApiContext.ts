import { createContext, useContext } from 'react'
import type { VazhipaduApi } from './types'

export const ApiContext = createContext<VazhipaduApi | null>(null)

/** The API instance for the current tree (the app's mock API, or a test instance). */
export function useApi(): VazhipaduApi {
  const api = useContext(ApiContext)
  if (!api) throw new Error('useApi must be used inside <ApiContext value={api}>')
  return api
}
