import { X } from 'lucide-react'
import { forwardRef, useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'

import {
  parseRideSearchParams,
  toRideSearchParams,
} from '../../utils/rideSearchParams'
import { formatRideDate } from '../../utils/rideFormat'
import RideResults from './RideResults'

/**
 * Results area under the hero: the active filters plus the matching rides.
 * The heading is focusable so the page can move keyboard and screen-reader
 * focus here after a search or a page change.
 */
const RideSearchSummary = forwardRef<HTMLHeadingElement>(
  function RideSearchSummary(_props, headingRef) {
    const [searchParams, setSearchParams] = useSearchParams()
    const filters = parseRideSearchParams(searchParams)
    const sectionRef = useRef<HTMLElement>(null)
    const pageChangeRequested = useRef(false)

    const chips = [
      filters.origin && `From ${filters.origin}`,
      filters.destination && `To ${filters.destination}`,
      filters.date && formatRideDate(filters.date),
      filters.minSeats && filters.minSeats > 1 && `${filters.minSeats}+ seats`,
    ].filter(Boolean) as string[]

    function changePage(page: number) {
      pageChangeRequested.current = true
      setSearchParams(toRideSearchParams({ ...filters, page }))
    }

    // After a page change, return to the top of the results and move focus there.
    useEffect(() => {
      if (!pageChangeRequested.current) return
      pageChangeRequested.current = false

      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      sectionRef.current?.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'start',
      })
      if (headingRef && 'current' in headingRef) {
        headingRef.current?.focus({ preventScroll: true })
      }
    }, [filters.page, headingRef])

    return (
      <section
        ref={sectionRef}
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

          <button
            type="button"
            className="btn-outline mt-4"
            onClick={() => setSearchParams({})}
          >
            <X size={16} aria-hidden="true" />
            Clear search
          </button>

          <RideResults filters={filters} onPageChange={changePage} />
        </div>
      </section>
    )
  },
)

export default RideSearchSummary
