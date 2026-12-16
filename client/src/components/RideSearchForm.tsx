import { ArrowLeftRight, CalendarDays, MapPin, Search, Users } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'

import { parseRideSearchParams,   toRideSearchParams,
 } from '../utils/rideSearchParams'

const DEFAULT_SEAT_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8]

// Today's date in the visitor's own timezone as YYYY-MM-DD (toISOString would use UTC).
function todayIso(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')

  return `${now.getFullYear()}-${month}-${day}`
}

interface RideSearchFormProps {
  // Called after a valid search has been written to the URL.
  onSearch?: () => void
}

/**
 * Hero search form. The URL is the source of truth: the fields start from the
 * current query string and a submit writes the new query string back.
 * Fields are remounted whenever the URL changes (back/forward, shared links).
 */
export default function RideSearchForm({ onSearch }: RideSearchFormProps) {
  const [searchParams] = useSearchParams()

  return (
    <RideSearchFields
      key={searchParams.toString()}
      onSearch={onSearch}
    />
  )
}

function RideSearchFields({ onSearch }: RideSearchFormProps) {
  const [searchParams, setSearchParams] = useSearchParams()
  const initial = parseRideSearchParams(searchParams)
  const fieldId = useId()

  const [origin, setOrigin] = useState(initial.origin ?? '')
  const [destination, setDestination] = useState(initial.destination ?? '')
  const [date, setDate] = useState(initial.date ?? '')
  const [minSeats, setMinSeats] = useState(String(initial.minSeats ?? 1))
  const [error, setError] = useState('')

  // Keep a larger value from a hand-edited URL selectable.
  const seatOptions =
    initial.minSeats && !DEFAULT_SEAT_OPTIONS.includes(initial.minSeats)
      ? [...DEFAULT_SEAT_OPTIONS, initial.minSeats]
      : DEFAULT_SEAT_OPTIONS

  function swapPlaces() {
    setOrigin(destination)
    setDestination(origin)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!origin.trim() && !destination.trim()) {
      setError('Enter a departure town or a destination to search.')
      return
    }

    setError('')
    setSearchParams(
      toRideSearchParams({
        origin,
        destination,
        date,
        minSeats: Number(minSeats),
      }),
    )
    onSearch?.()
  }

  const errorId = `${fieldId}-error`

  return (
    <form
      role="search"
      aria-label="Search rides"
      noValidate
      onSubmit={handleSubmit}
      className="card mt-6 grid gap-3 p-4 sm:mt-7 sm:grid-cols-2 sm:p-5"
    >
      <div className="relative">
        <label htmlFor={`${fieldId}-from`} className="mb-1.5 block text-xs font-semibold text-muted">
          From
        </label>
        <MapPin size={17} aria-hidden="true" className="pointer-events-none absolute bottom-3.5 left-3.5 text-muted" />
        <input
          id={`${fieldId}-from`}
          className="input min-h-12 pl-10"
          value={origin}
          maxLength={100}
          autoComplete="off"
          placeholder="Departure town"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          onChange={(event) => setOrigin(event.target.value)}
        />
      </div>

      <div className="relative">
        <label htmlFor={`${fieldId}-to`} className="mb-1.5 block text-xs font-semibold text-muted">
          To
        </label>
        <MapPin size={17} aria-hidden="true" className="pointer-events-none absolute bottom-3.5 left-3.5 text-muted" />
        <input
          id={`${fieldId}-to`}
          className="input min-h-12 pl-10 pr-12"
          value={destination}
          maxLength={100}
          autoComplete="off"
          placeholder="Destination"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          onChange={(event) => setDestination(event.target.value)}
        />
        <button
          type="button"
          onClick={swapPlaces}
          aria-label="Swap departure and destination"
          className="absolute bottom-1.5 right-1.5 inline-flex size-9 items-center justify-center rounded-control text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          <ArrowLeftRight size={16} aria-hidden="true" />
        </button>
      </div>

      <div className="relative">
        <label htmlFor={`${fieldId}-date`} className="mb-1.5 block text-xs font-semibold text-muted">
          Date
        </label>
        <CalendarDays size={17} aria-hidden="true" className="pointer-events-none absolute bottom-3.5 left-3.5 text-muted" />
        <input
          id={`${fieldId}-date`}
          type="date"
          className="input min-h-12 pl-10"
          value={date}
          min={todayIso()}
          onChange={(event) => setDate(event.target.value)}
        />
      </div>

      <div className="relative">
        <label htmlFor={`${fieldId}-seats`} className="mb-1.5 block text-xs font-semibold text-muted">
          Seats
        </label>
        <Users size={17} aria-hidden="true" className="pointer-events-none absolute bottom-3.5 left-3.5 text-muted" />
        <select
          id={`${fieldId}-seats`}
          className="input min-h-12 pl-10"
          value={minSeats}
          onChange={(event) => setMinSeats(event.target.value)}
        >
          {seatOptions.map((seats) => (
            <option key={seats} value={seats}>
              {seats} {seats === 1 ? 'seat' : 'seats'}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p id={errorId} role="alert" className="rounded-control border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-sm text-danger sm:col-span-2">
          {error}
        </p>
      )}

      <button type="submit" className="btn-primary min-h-12 text-base sm:col-span-2">
        <Search size={18} aria-hidden="true" />
        Search rides
      </button>
    </form>
  )
}
