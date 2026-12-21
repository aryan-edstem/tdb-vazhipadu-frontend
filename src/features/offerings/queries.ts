import { useQuery } from '@tanstack/react-query'
import { useApi } from '../../api'

export function useTemples() {
  const api = useApi()
  return useQuery({ queryKey: ['temples'], queryFn: () => api.getTemples() })
}

/** A temple's offerings. Keyed by temple, so a slow response for one temple never shows under another. */
export function useOfferings(templeId: string | null) {
  const api = useApi()
  return useQuery({
    queryKey: ['offerings', templeId],
    queryFn: () => api.getOfferings(templeId as string),
    enabled: templeId !== null,
  })
}
