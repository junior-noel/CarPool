// Display helpers for ride data. They only format; they never change values.

// Format a YYYY-MM-DD string without timezone shifting (new Date('YYYY-MM-DD') would use UTC).
export function formatRideDate(value: string): string {
  const [year, month, day] = value.split('-').map(Number)

  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

// Convert HH:mm:ss to a 24-hour HH:mm label.
export function formatRideTime(value: string): string {
  return value.slice(0, 5)
}

// Price per seat in the platform currency, e.g. "2,500 FCFA".
export function formatRidePrice(value: number): string {
  return `${value.toLocaleString('en-US')} FCFA`
}
