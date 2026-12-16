
import { useState, type FormEvent } from 'react'
import { CalendarDays, MapPin, Search, Users } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import type { RideSearchFilters } from '../../types/ride.types'
import { toRideSearchParams } from '../../utils/rideSearchParams'

/**
 * Returns today's date in the visitor's local timezone.
 * This avoids using UTC dates that could be a day ahead or behind locally.
 */
function getTodayLocalDate(): string {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

export default function RideSearchForm() {
  const navigate = useNavigate()

  const [origin, setOrigin] = useState('')
  const [destination, setDestination] = useState('')
  const [date, setDate] = useState('')
  const [minSeats, setMinSeats] = useState('1')
  const [error, setError] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    const cleanOrigin = origin.trim()
    const cleanDestination = destination.trim()

    // The backend accepts optional filters, but a useful route search
    // should have both an origin and a destination.
    if (!cleanOrigin || !cleanDestination) {
      setError('Enter both your departure and destination locations.')
      return
    }

    // Keep the form aligned with the backend SearchRidesDto constraints.
    if (cleanOrigin.length > 100 || cleanDestination.length > 100) {
      setError('Location names must not exceed 100 characters.')
      return
    }

    const seats = Number(minSeats)

    if (!Number.isInteger(seats) || seats < 1 || seats > 50) {
      setError('Choose between 1 and 50 seats.')
      return
    }

    const filters: RideSearchFilters = {
      origin: cleanOrigin,
      destination: cleanDestination,
      ...(date ? { date } : {}),
      minSeats: seats,
      page: 1,
    }

    const params = toRideSearchParams(filters)

    // Keep the search shareable and make the URL the source of truth.
    navigate({
      pathname: '/',
      search: params.toString() ? `?${params.toString()}` : '',
    })
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-7 rounded-2xl border border-border bg-surface p-4 shadow-card sm:mt-8 sm:p-5"
      aria-label="Search for available rides"
    >
      <div className="mb-4 flex items-center gap-2">
        <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Search size={18} aria-hidden="true" />
        </span>

        <div>
          <h2 className="text-base font-bold text-foreground">
            Find your next ride
          </h2>
          <p className="text-xs text-muted">
            Where would you like to go?
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-muted">
            <MapPin size={14} aria-hidden="true" />
            From
          </span>
          <input
            type="text"
            name="origin"
            value={origin}
            onChange={(event) => setOrigin(event.target.value)}
            placeholder="Departure city"
            maxLength={100}
            autoComplete="address-level2"
            required
            className="input min-h-12"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-muted">
            <MapPin size={14} aria-hidden="true" />
            To
          </span>
          <input
            type="text"
            name="destination"
            value={destination}
            onChange={(event) => setDestination(event.target.value)}
            placeholder="Destination city"
            maxLength={100}
            autoComplete="off"
            required
            className="input min-h-12"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-muted">
            <CalendarDays size={14} aria-hidden="true" />
            Travel date
            <span className="font-normal">(optional)</span>
          </span>
          <input
            type="date"
            name="date"
            value={date}
            min={getTodayLocalDate()}
            onChange={(event) => setDate(event.target.value)}
            className="input min-h-12"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-muted">
            <Users size={14} aria-hidden="true" />
            Passengers
          </span>
          <select
            name="minSeats"
            value={minSeats}
            onChange={(event) => setMinSeats(event.target.value)}
            className="input min-h-12"
          >
            {[1, 2, 3, 4, 5].map((seats) => (
              <option key={seats} value={seats}>
                {seats} {seats === 1 ? 'passenger' : 'passengers'}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-danger">
          {error}
        </p>
      )}

      <button
        type="submit"
        className="btn-primary mt-4 min-h-12 w-full justify-center text-sm shadow-pop transition-transform duration-200 hover:-translate-y-0.5 sm:text-base"
      >
        <Search size={18} aria-hidden="true" />
        Search available rides
      </button>

      <p className="mt-3 text-center text-xs text-muted">
        You can search for rides without creating an account.
      </p>
    </form>
  )
}
