import { useId, useState } from 'react'
import type { Temple } from '../../api'
import { Button, EmptyState, ErrorState, LoadingState } from '../../components/ui'
import { OfferingCard } from './OfferingCard'
import { useOfferings } from './queries'
import { searchOfferings } from './searchOfferings'

/** Search box and offering list for one temple, with loading, empty and error states. */
export function OfferingsBrowser({ temple }: { temple: Temple }) {
  const [query, setQuery] = useState('')
  const searchId = useId()
  const offerings = useOfferings(temple.id)

  let content
  if (offerings.isPending) {
    content = <LoadingState label={`Loading offerings for ${temple.name}…`} />
  } else if (offerings.isError) {
    content = (
      <ErrorState
        title="We couldn't load the offerings."
        message={offerings.error.message}
        onRetry={() => void offerings.refetch()}
      />
    )
  } else {
    const matches = searchOfferings(offerings.data, query)
    const hasBookable = offerings.data.some((o) => o.active)
    content = (
      <>
        <p role="status" className="sr-only">
          {matches.length === 1 ? '1 offering' : `${matches.length} offerings`}
        </p>
        {matches.length > 0 ? (
          <ul aria-label="Offerings" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {matches.map((offering) => (
              <li key={offering.id}>
                <OfferingCard offering={offering} />
              </li>
            ))}
          </ul>
        ) : hasBookable ? (
          <EmptyState title={`No offerings match “${query.trim()}”.`}>
            <Button variant="ghost" size="sm" onClick={() => setQuery('')} className="mt-2">
              Clear search
            </Button>
          </EmptyState>
        ) : (
          <EmptyState title="No offerings can be booked at this temple right now." />
        )}
      </>
    )
  }

  return (
    <section aria-labelledby="offerings-heading" className="mt-8">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <h2 id="offerings-heading" className="text-xl font-semibold text-stone-900">
          Offerings at {temple.name}
        </h2>
        <div className="w-full sm:w-72">
          <label htmlFor={searchId} className="mb-1 block text-sm font-medium text-stone-700">
            Search offerings
          </label>
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. Pushpanjali"
            autoComplete="off"
            className="min-h-11 w-full rounded-lg border border-stone-300 bg-white px-3 text-base shadow-sm placeholder:text-stone-500 focus:border-brand-600"
          />
        </div>
      </div>
      {content}
    </section>
  )
}
