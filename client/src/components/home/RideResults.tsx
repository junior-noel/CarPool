
import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CarFront,
  MapPin,
  RefreshCw,
  Users,
} from 'lucide-react'

import { searchRides } from '../../services/rides.service'
import type {
  RideSearchFilters,
  RideSearchResponse,
} from '../../types/ride.types'
import {
  hasRideSearch,
  parseRideSearchParams,
  toRideSearchParams,
} from '../../utils/rideSearchParams'

type SearchStatus = 'idle' | 'loading' | 'success' | 'error'

function formatDepartureDate(date: string): string {
  // Add a local midday time to avoid displaying the previous day
  // because of timezone conversion.
  const parsedDate = new Date(`${date}T12:00:00`)

  if (Number.isNaN(parsedDate.getTime())) return date

  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsedDate)
}

function formatDepartureTime(time: string): string {
  return time.slice(0, 5)
}

function RideCard({
  ride,
}: {
  ride: RideSearchResponse['items'][number]
}) {
  return (
    <article className="card p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-pop sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="badge">
          <Users size={14} aria-hidden="true" />
          {ride.availableSeats} seat{ride.availableSeats === 1 ? '' : 's'} available
        </span>

        <p className="text-right">
          <span className="block text-xs text-muted">Price per seat</span>
          <span className="text-lg font-bold text-primary text-tabular">
            {ride.pricePerSeat.toLocaleString('en-US')}
          </span>
        </p>
      </div>

      <div className="my-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <div className="min-w-0">
          <p className="mb-1 text-xs font-medium text-muted">From</p>
          <p className="break-words font-semibold text-foreground">
            {ride.origin}
          </p>
        </div>

        <ArrowRight
          size={20}
          className="text-primary"
          aria-hidden="true"
        />

        <div className="min-w-0 text-right">
          <p className="mb-1 text-xs font-medium text-muted">To</p>
          <p className="break-words font-semibold text-foreground">
            {ride.destination}
          </p>
        </div>
      </div>

      <div className="grid gap-3 border-t border-border pt-4 sm:grid-cols-2">
        <div className="flex items-center gap-2 text-sm text-muted">
          <CalendarDays size={17} className="shrink-0 text-primary" />
          <span>
            {formatDepartureDate(ride.departureDate)} ·{' '}
            {formatDepartureTime(ride.departureTime)}
          </span>
        </div>

        <div className="flex items-center gap-2 text-sm text-muted">
          <CarFront size={17} className="shrink-0 text-primary" />
          <span>
            {ride.vehicle.color} {ride.vehicle.model}
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-sm text-muted">
          Driver: <span className="font-semibold text-foreground">
            {ride.driver.firstName}
          </span>
        </p>

        <p className="text-xs text-muted">
          {ride.vehicle.capacity} vehicle seats
        </p>
      </div>
    </article>
  )
}

export default function RideResults() {
  const [searchParams, setSearchParams] = useSearchParams()

  // Depend on the query string rather than the URLSearchParams object itself.
  const searchKey = searchParams.toString()

  const [results, setResults] = useState<RideSearchResponse | null>(null)
  const [status, setStatus] = useState<SearchStatus>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  const filters: RideSearchFilters = parseRideSearchParams(
    new URLSearchParams(searchKey),
  )

  const hasSearch = hasRideSearch(filters)

  useEffect(() => {
    if (!hasSearch) {
      setResults(null)
      setStatus('idle')
      setErrorMessage('')
      return
    }

    const controller = new AbortController()

    async function loadRides() {
      setStatus('loading')
      setErrorMessage('')

      try {
        const response = await searchRides(filters, controller.signal)

        if (!controller.signal.aborted) {
          setResults(response)
          setStatus('success')
        }
      } catch {
        if (!controller.signal.aborted) {
          setErrorMessage(
            'We could not load rides at the moment. Please try again.',
          )
          setStatus('error')
        }
      }
    }

    void loadRides()

    // Cancel the previous request when the search changes or the
    // component is removed from the page.
    return () => controller.abort()
  }, [searchKey, retryCount])

  const changePage = useCallback(
    (page: number) => {
      const nextParams = toRideSearchParams({
        ...filters,
        page,
      })

      setSearchParams(nextParams)
    },
    [filters, setSearchParams],
  )

  if (!hasSearch) return null

  return (
    <section
      id="ride-results"
      aria-labelledby="ride-results-heading"
      className="relative mx-auto w-full max-w-[1600px] px-4 py-12 sm:px-6 lg:px-12 lg:py-16"
    >
      <div className="mb-7">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-primary">
          Ride discovery
        </p>

        <h2
          id="ride-results-heading"
          className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
        >
          Available rides
        </h2>

        <p className="mt-2 text-sm text-muted">
          Find a journey that matches your plans.
        </p>
      </div>

      {status === 'loading' && (
        <div
          className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
          role="status"
          aria-label="Loading available rides"
        >
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="card min-h-52 animate-pulse p-5"
            >
              <div className="mb-6 h-5 w-32 rounded bg-surface-muted" />
              <div className="mb-4 h-6 w-3/4 rounded bg-surface-muted" />
              <div className="h-4 w-1/2 rounded bg-surface-muted" />
            </div>
          ))}
        </div>
      )}

      {status === 'error' && (
        <div
          className="card flex flex-col items-center px-5 py-10 text-center"
          role="alert"
        >
          <AlertCircle size={32} className="mb-3 text-danger" />
          <h3 className="font-semibold text-foreground">
            Something went wrong
          </h3>
          <p className="mt-2 max-w-md text-sm text-muted">
            {errorMessage}
          </p>

          <button
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
            className="btn-primary mt-5"
          >
            <RefreshCw size={16} />
            Try again
          </button>
        </div>
      )}

      {status === 'success' && results && (
        <>
          {results.items.length === 0 ? (
            <div className="card flex flex-col items-center px-5 py-12 text-center">
              <MapPin size={32} className="mb-3 text-muted" />
              <h3 className="font-semibold text-foreground">
                No rides found
              </h3>
              <p className="mt-2 max-w-md text-sm text-muted">
                We couldn't find any available rides matching your search.
                Try changing your route, date or required seats.
              </p>
            </div>
          ) : (
            <>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm text-muted">
                  <span className="font-semibold text-foreground">
                    {results.total}
                  </span>{' '}
                  {results.total === 1 ? 'ride' : 'rides'} found
                </p>

                <p className="text-xs text-muted">
                  Page {results.page} of {results.totalPages}
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {results.items.map((ride) => (
                  <RideCard key={ride.id} ride={ride} />
                ))}
              </div>

              {results.totalPages > 1 && (
                <nav
                  aria-label="Ride results pages"
                  className="mt-8 flex items-center justify-center gap-4"
                >
                  <button
                    type="button"
                    disabled={results.page <= 1}
                    onClick={() => changePage(results.page - 1)}
                    className="btn-outline"
                  >
                    <ArrowLeft size={16} />
                    Previous
                  </button>

                  <span className="text-sm text-muted">
                    {results.page} / {results.totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={results.page >= results.totalPages}
                    onClick={() => changePage(results.page + 1)}
                    className="btn-outline"
                  >
                    Next
                    <ArrowRight size={16} />
                  </button>
                </nav>
              )}
            </>
          )}
        </>
      )}
    </section>
  )
}
