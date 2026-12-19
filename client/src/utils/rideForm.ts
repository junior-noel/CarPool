import axios from 'axios'

import type { DriverRide, RideInput, RideUpdate } from '../types/driverRide.types'
import type { Vehicle } from '../types/vehicle.types'

// Rides can be published up to this many days ahead (the backend uses the same value).
export const MAX_DAYS_AHEAD = 183
export const MAX_PRICE = 1_000_000

// Form values stay as text while the driver types.
export interface RideFormValues {
  origin: string
  destination: string
  departureDate: string
  departureTime: string
  vehicleId: string
  availableSeats: string
  pricePerSeat: string
}

export type RideFormErrors = Partial<Record<keyof RideFormValues, string>>

// Date as YYYY-MM-DD in the visitor's own timezone, offset by whole days.
export function localDateIso(offsetDays = 0): string {
  const date = new Date()
  date.setDate(date.getDate() + offsetDays)

  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${date.getFullYear()}-${month}-${day}`
}

export function emptyRideForm(vehicles: Vehicle[]): RideFormValues {
  const first = vehicles[0]

  return {
    origin: '',
    destination: '',
    departureDate: '',
    departureTime: '',
    vehicleId: first?.id ?? '',
    availableSeats: first ? String(first.seats) : '',
    pricePerSeat: '',
  }
}

export function rideToFormValues(ride: DriverRide): RideFormValues {
  return {
    origin: ride.origin,
    destination: ride.destination,
    departureDate: ride.departureDate,
    departureTime: ride.departureTime.slice(0, 5),
    vehicleId: ride.vehicle.id,
    availableSeats: String(ride.availableSeats),
    pricePerSeat: String(ride.pricePerSeat),
  }
}

function isRealDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false

  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  )
}

function checkPlace(value: string, label: string): string | undefined {
  const text = value.trim()

  if (!text) return `${label} is required.`
  if (text.length > 100) return `${label} must be 100 characters or fewer.`
}

/** Validate the form against the chosen vehicle; an empty object means acceptable. */
export function validateRideForm(
  values: RideFormValues,
  vehicles: Vehicle[],
  // When editing, a date the driver did not touch is left for the server to judge.
  unchangedDate?: string,
): RideFormErrors {
  const errors: RideFormErrors = {}

  const origin = checkPlace(values.origin, 'Departure town')
  const destination = checkPlace(values.destination, 'Destination')
  if (origin) errors.origin = origin
  if (destination) errors.destination = destination

  const vehicle = vehicles.find((item) => item.id === values.vehicleId)
  if (!vehicle) errors.vehicleId = 'Choose one of your vehicles.'

  if (!isRealDate(values.departureDate)) {
    errors.departureDate = 'Choose the departure date.'
  } else if (values.departureDate === unchangedDate) {
    // Already saved; nothing to check here.
  } else if (values.departureDate < localDateIso()) {
    errors.departureDate = 'The departure date cannot be in the past.'
  } else if (values.departureDate > localDateIso(MAX_DAYS_AHEAD)) {
    errors.departureDate = 'Rides can only be published up to 6 months ahead.'
  }

  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(values.departureTime)) {
    errors.departureTime = 'Choose the departure time.'
  }

  const seats = Number(values.availableSeats)
  if (!/^\d+$/.test(values.availableSeats.trim()) || seats < 1) {
    errors.availableSeats = 'Enter a whole number of seats, at least 1.'
  } else if (vehicle && seats > vehicle.seats) {
    errors.availableSeats = `This vehicle has ${vehicle.seats} passenger ${vehicle.seats === 1 ? 'seat' : 'seats'}.`
  }

  const price = Number(values.pricePerSeat)
  if (!/^\d+$/.test(values.pricePerSeat.trim()) || price > MAX_PRICE) {
    errors.pricePerSeat = `Enter a price in whole FCFA, from 0 to ${MAX_PRICE.toLocaleString('en-US')}.`
  }

  return errors
}

/** Convert validated form values into the API payload. */
export function toRideInput(values: RideFormValues): RideInput {
  return {
    origin: values.origin.trim(),
    destination: values.destination.trim(),
    departureDate: values.departureDate,
    departureTime: values.departureTime,
    availableSeats: Number(values.availableSeats),
    pricePerSeat: Number(values.pricePerSeat),
    vehicleId: values.vehicleId,
  }
}

/** Only the fields that differ from the saved ride, so PATCH stays minimal. */
export function diffRide(ride: DriverRide, values: RideFormValues): RideUpdate {
  const next = toRideInput(values)
  const changes: RideUpdate = {}

  if (next.origin !== ride.origin) changes.origin = next.origin
  if (next.destination !== ride.destination) changes.destination = next.destination
  if (next.departureDate !== ride.departureDate) changes.departureDate = next.departureDate
  if (`${next.departureTime}:00` !== ride.departureTime) changes.departureTime = next.departureTime
  if (next.availableSeats !== ride.availableSeats) changes.availableSeats = next.availableSeats
  if (next.pricePerSeat !== ride.pricePerSeat) changes.pricePerSeat = next.pricePerSeat
  if (next.vehicleId !== ride.vehicle.id) changes.vehicleId = next.vehicleId

  return changes
}

/** Turn backend and network failures into messages the driver can act on. */
export function getRideError(error: unknown): string {
  if (axios.isAxiosError<{ message?: string | string[] }>(error)) {
    if (!error.response) {
      return 'We could not reach the server. Check your internet connection and try again.'
    }

    const { status, data } = error.response
    const message = Array.isArray(data?.message) ? data.message[0] : data?.message

    if (status === 401) return 'Your session has expired. Please log in again.'
    if (status === 403) {
      return message && !message.startsWith('Only approved drivers')
        ? message
        : 'Only approved drivers can manage rides. If your application was just approved, log out and log in again.'
    }
    if ([400, 404, 409].includes(status) && message) return message
    if (status === 429) return 'Too many requests. Please wait a moment and try again.'
  }

  return 'Something went wrong. Please try again.'
}
