import { useSearchParams } from 'react-router-dom'
import { EmptyState, ErrorState, LoadingState, PageHeader } from '../components/ui'
import { OfferingsBrowser } from '../features/offerings/OfferingsBrowser'
import { TemplePicker } from '../features/offerings/TemplePicker'
import { useTemples } from '../features/offerings/queries'

export default function BookingPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const temples = useTemples()
  const selectedTemple = temples.data?.find((t) => t.id === searchParams.get('temple')) ?? null

  const selectTemple = (templeId: string) =>
    setSearchParams(
      (params) => {
        params.set('temple', templeId)
        return params
      },
      { replace: true },
    )

  return (
    <section aria-labelledby="booking-heading">
      <PageHeader
        id="booking-heading"
        title="Book a vazhipadu"
        description="Choose a temple and the offerings you would like the priest to perform."
      />
      {temples.isPending ? (
        <LoadingState label="Loading temples…" />
      ) : temples.isError ? (
        <ErrorState
          title="We couldn't load the temples."
          message={temples.error.message}
          onRetry={() => void temples.refetch()}
        />
      ) : (
        <>
          <TemplePicker temples={temples.data} selectedId={selectedTemple?.id ?? null} onSelect={selectTemple} />
          {selectedTemple ? (
            // Keyed by temple so the search box starts empty for each temple.
            <OfferingsBrowser key={selectedTemple.id} temple={selectedTemple} />
          ) : (
            <div className="mt-8">
              <EmptyState title="Choose a temple to see its offerings." />
            </div>
          )}
        </>
      )}
    </section>
  )
}
