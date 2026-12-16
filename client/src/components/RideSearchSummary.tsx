import { X } from 'lucide-react'
import { forwardRef } from 'react'
import { useSearchParams } from 'react-router-dom'

import { parseRideSearchParams } from '../utils/rideSearchParams'
// Format a YYYY-MM-DD string without timezone shifting.
function formatDate(value: string): string {
  const [year, month, day] = value.split('-').map(Number)

  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

/**
 * Honest summary of the active search filters. Ride results arrive in the
 * next stage, so no rides are shown here. The heading is focusable so the
 * page can move keyboard and screen-reader focus here after a search.
 */
const RideSearchSummary = forwardRef<HTMLHeadingElement>(
  function RideSearchSummary(_props, headingRef) {
    const [searchParams, setSearchParams] = useSearchParams()
    const filters = parseRideSearchParams(searchParams)

    const chips = [
      filters.origin && `From ${filters.origin}`,
      filters.destination && `To ${filters.destination}`,
      filters.date && formatDate(filters.date),
      filters.minSeats && filters.minSeats > 1 && `${filters.minSeats}+ seats`,
    ].filter(Boolean) as string[]

    return (
      <section
        id="ride-results"
        aria-labelledby="ride-results-heading"
        className="mx-auto w-full max-w-5xl scroll-mt-24 px-4 pb-10 sm:px-6"
      >
        <div className="card">
          <h2
            id="ride-results-heading"
            ref={headingRef}
            tabIndex={-1}
            className="text-xl font-bold text-foreground focus:outline-none"
          >
            Your search
          </h2>

          <ul className="mt-3 flex flex-wrap gap-2">
            {chips.map((chip) => (
              <li key={chip} className="badge">{chip}</li>
            ))}
          </ul>

          <p className="mt-3 text-sm text-muted">
            Matching rides will appear here soon.
          </p>

          <button
            type="button"
            className="btn-outline mt-4"
            onClick={() => setSearchParams({})}
          >
            <X size={16} aria-hidden="true" />
            Clear search
          </button>
        </div>
      </section>
    )
  },
)

export default RideSearchSummary
