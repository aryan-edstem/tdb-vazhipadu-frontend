import type { Offering } from '../../api'
import { Card } from '../../components/ui'
import { formatRupees } from '../../lib/format'

export function OfferingCard({ offering }: { offering: Offering }) {
  return (
    <Card className="flex items-center justify-between gap-3 p-4">
      <h3 className="font-medium text-stone-900">{offering.name}</h3>
      <p className="shrink-0 rounded-full bg-saffron-50 px-3 py-1 text-sm font-semibold text-saffron-700">
        <span className="sr-only">Price: </span>
        {formatRupees(offering.price)}
      </p>
    </Card>
  )
}
