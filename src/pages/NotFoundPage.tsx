import { Link } from 'react-router-dom'
import { EmptyState, PageHeader } from '../components/ui'

export default function NotFoundPage() {
  return (
    <section aria-labelledby="not-found-heading">
      <PageHeader id="not-found-heading" title="Page not found" />
      <EmptyState title="We couldn't find that page.">
        <Link to="/" className="font-medium text-brand-700 underline underline-offset-2">
          Go to booking
        </Link>
      </EmptyState>
    </section>
  )
}
