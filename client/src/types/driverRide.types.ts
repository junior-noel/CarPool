/**
 * Types for a driver's own rides.
 *
 * They mirror GET /rides/mine, POST /rides and PATCH /rides/:id.
 */
import type { RideStatus } from './ride.types'

// A ride as returned to its own driver by GET /rides/mine.
export interface DriverRide {
  id: string
  origin: string
  destination: string
  // Local departure day in YYYY-MM-DD format.
  departureDate: string
  // Local departure time in HH:mm:ss format.
  departureTime: string
  pricePerSeat: number
  availableSeats: number
  // Seat capacity of the ride (the vehicle's passenger seats when it was published).
  totalSeats: number
  status: RideStatus
  vehicle: {
    id: string
    make: string
    model: string
    color: string
    licensePlate: string
    seats: number
  }
  createdAt: string
}

// Values accepted when publishing a ride (matches the backend CreateRideDto).
export interface RideInput {
  origin: string
  destination: string
  departureDate: string
  departureTime: string
  availableSeats: number
  pricePerSeat: number
  vehicleId: string
  // Confirms publishing although the driver has other rides near this time.
  acknowledgeOverlap?: boolean
}

// PATCH accepts any subset of the fields above.
export type RideUpdate = Partial<RideInput>

// Machine-readable reasons the backend gives when it refuses to publish.
export type RideConflictCode =
  | 'DUPLICATE_RIDE'
  | 'SAME_TIME_CONFLICT'
  | 'NEARBY_RIDES'

export interface RideConflictRide {
  id: string
  origin: string
  destination: string
  departureDate: string
  departureTime: string
}

export interface RideConflict {
  code: RideConflictCode
  message: string
  conflicts: RideConflictRide[]
}
