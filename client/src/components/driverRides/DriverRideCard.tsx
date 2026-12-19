import { CalendarDays, Car, Clock, Pencil, Users, XCircle } from 'lucide-react'
import { useState } from 'react'

import { cancelRide } from '../../services/driverRides.service'
import type { RideStatus } from '../../types/ride.types'
import type { DriverRide } from '../../types/driverRide.types'
import { formatRideDate, formatRidePrice, formatRideTime } from '../../utils/rideFormat'
import { getRideError } from '../../utils/rideForm'

const statusStyles: Record<RideStatus, { label: string; className: string }> = {
  scheduled: { label: 'Scheduled', className: 'bg-primary-soft text-primary' },
  ongoing: { label: 'Ongoing', className: 'bg-accent/15 text-accent' },
  completed: { label: 'Completed', className: 'bg-success/10 text-success' },
  cancelled: { label: 'Cancelled', className: 'bg-danger/10 text-danger' },
}

interface DriverRideCardProps {
  ride: DriverRide
  onEdit: (ride: DriverRide) => void
  onCancelled: () => void
}

export default function DriverRideCard({ ride, onEdit, onCancelled }: DriverRideCardProps) {
  const [isConfirming, setIsConfirming] = useState(false)
  const [isCancelling, setIsCancelling] = useState(false)
  const [error, setError] = useState('')
  const status = statusStyles[ride.status]
  const isScheduled = ride.status === 'scheduled'

  async function handleCancel() {
    try {
      setIsCancelling(true)
      setError('')
      await cancelRide(ride.id)
      onCancelled()
    } catch (cancelError) {
      setError(getRideError(cancelError))
      setIsCancelling(false)
    }
  }

  return (
    <li className="card flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 text-lg font-bold text-foreground">
          <span className="break-words">{ride.origin}</span>
          <span aria-hidden="true" className="mx-2 text-muted">→</span>
          <span className="sr-only"> to </span>
          <span className="break-words">{ride.destination}</span>
        </h3>
        <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${status.className}`}>
          {status.label}
        </span>
      </div>

      <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
        <span className="inline-flex items-center gap-1.5"><CalendarDays size={15} aria-hidden="true" />{formatRideDate(ride.departureDate)}</span>
        <span className="inline-flex items-center gap-1.5"><Clock size={15} aria-hidden="true" />{formatRideTime(ride.departureTime)}</span>
        <span className="inline-flex items-center gap-1.5"><Users size={15} aria-hidden="true" />{ride.availableSeats} of {ride.totalSeats} seats left</span>
      </p>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="inline-flex items-center gap-1.5 text-sm text-muted">
          <Car size={15} aria-hidden="true" />
          {ride.vehicle.color} {ride.vehicle.make} {ride.vehicle.model} · {ride.vehicle.licensePlate}
        </p>
        <p className="font-extrabold text-primary">{formatRidePrice(ride.pricePerSeat)}<span className="ml-1 text-xs font-medium text-muted">/ seat</span></p>
      </div>

      {error && (
        <p role="alert" className="rounded-control border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-sm text-danger">{error}</p>
      )}

      {isScheduled && (isConfirming ? (
        <div role="group" aria-label={`Confirm cancelling the ride to ${ride.destination}`} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-medium text-foreground">Cancel this ride? Passengers with bookings will be cancelled too.</p>
          <div className="flex gap-3">
            <button type="button" className="btn-outline" disabled={isCancelling} onClick={() => setIsConfirming(false)}>Keep it</button>
            <button type="button" className="btn border border-danger/30 bg-danger/10 text-danger hover:bg-danger/20" disabled={isCancelling} onClick={handleCancel}>
              {isCancelling ? 'Cancelling…' : 'Yes, cancel ride'}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex gap-3">
          <button type="button" className="btn-outline" onClick={() => onEdit(ride)}>
            <Pencil size={15} aria-hidden="true" />Edit
          </button>
          <button type="button" className="btn-outline" onClick={() => { setError(''); setIsConfirming(true) }}>
            <XCircle size={15} aria-hidden="true" />Cancel ride
          </button>
        </div>
      ))}
    </li>
  )
}
