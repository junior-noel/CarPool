import { CalendarDays, Car, Clock, Users } from 'lucide-react'
import { Link } from 'react-router-dom'

import { useAuth } from '../../hooks/useAuth'
import type { RideSearchItem } from '../../types/ride.types'
import {
  formatRideDate,
  formatRidePrice,
  formatRideTime,
} from '../../utils/rideFormat'

export default function RideCard({ ride }: { ride: RideSearchItem }) {
  const { isAuthenticated } = useAuth()
  const seatsLabel = `${ride.availableSeats} ${ride.availableSeats === 1 ? 'seat' : 'seats'} left`

  return (
    <li className="card flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-2">
        <h3 className="text-lg font-bold text-foreground">
          <span className="wrap-break-words">{ride.origin}</span>
          <span aria-hidden="true" className="mx-2 text-muted">→</span>
          <span className="sr-only"> to </span>
          <span className="wrap-break-words">{ride.destination}</span>
        </h3>

        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays size={15} aria-hidden="true" />
            {formatRideDate(ride.departureDate)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock size={15} aria-hidden="true" />
            {formatRideTime(ride.departureTime)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users size={15} aria-hidden="true" />
            {seatsLabel}
          </span>
        </p>

        <p className="inline-flex items-center gap-1.5 text-sm text-muted">
          <Car size={15} aria-hidden="true" />
          {ride.driver.firstName} · {ride.vehicle.color} {ride.vehicle.model}
        </p>
      </div>

      <div className="flex shrink-0 flex-col gap-3 sm:items-end">
        <p className="whitespace-nowrap text-xl font-extrabold text-primary">
          {formatRidePrice(ride.pricePerSeat)}
          <span className="ml-1 text-xs font-medium text-muted">/ seat</span>
        </p>

        {/* Booking is not built yet, so a signed-in visitor gets an honest disabled button. */}
        {isAuthenticated ? (
          <button type="button" className="btn-primary w-full whitespace-nowrap sm:w-auto" disabled>
            Booking coming soon
          </button>
        ) : (
          <Link to="/login" className="btn-primary w-full whitespace-nowrap sm:w-auto">
            Request seat
          </Link>
        )}
      </div>
    </li>
  )
}
