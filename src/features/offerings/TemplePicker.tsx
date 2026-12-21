import type { Temple } from '../../api'

interface TemplePickerProps {
  temples: Temple[]
  selectedId: string | null
  onSelect: (templeId: string) => void
}

/** A radio group styled as cards: native radios keep arrow-key and screen-reader support. */
export function TemplePicker({ temples, selectedId, onSelect }: TemplePickerProps) {
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-semibold tracking-wide text-stone-700 uppercase">Choose a temple</legend>
      <div className="grid gap-3 sm:grid-cols-3">
        {temples.map((temple) => {
          const selected = temple.id === selectedId
          return (
            <label
              key={temple.id}
              className={
                'flex cursor-pointer items-start gap-3 rounded-xl border bg-white p-4 shadow-sm transition-colors ' +
                'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-600 ' +
                (selected ? 'border-brand-600 ring-1 ring-brand-600' : 'border-stone-200 hover:border-brand-300')
              }
            >
              <input
                type="radio"
                name="temple"
                value={temple.id}
                checked={selected}
                onChange={() => onSelect(temple.id)}
                className="mt-1 size-4 accent-brand-700"
              />
              <span>
                <span className="block font-medium text-stone-900">{temple.name}</span>
                <span className="block text-sm text-stone-600">{temple.location}</span>
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
