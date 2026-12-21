import { Spinner } from './Spinner'

/** Announces loading to screen readers and shows a spinner with a short label. */
export function LoadingState({ label }: { label: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 rounded-xl border border-dashed border-stone-300 bg-white px-4 py-10 text-stone-600">
      <Spinner />
      <span>{label}</span>
    </div>
  )
}
