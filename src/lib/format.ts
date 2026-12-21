const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

/** Formats whole rupees as Indian currency, e.g. 1500 → "₹1,500". */
export function formatRupees(amount: number): string {
  return inr.format(amount)
}

const displayDate = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

/** Formats a YYYY-MM-DD string for display, e.g. "2026-12-21" → "21 Dec 2026". */
export function formatIsoDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number)
  return displayDate.format(new Date(y ?? 0, (m ?? 1) - 1, d ?? 1))
}
