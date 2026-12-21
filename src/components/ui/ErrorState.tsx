import { Button } from './Button'

interface ErrorStateProps {
  title: string
  message?: string
  onRetry?: () => void
  retryLabel?: string
}

/** An error the user can act on; announced immediately via role="alert". */
export function ErrorState({ title, message, onRetry, retryLabel = 'Try again' }: ErrorStateProps) {
  return (
    <div role="alert" className="flex flex-col items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-4 text-red-900 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-semibold">{title}</p>
        {message && <p className="mt-1 text-sm text-red-800">{message}</p>}
      </div>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          {retryLabel}
        </Button>
      )}
    </div>
  )
}
