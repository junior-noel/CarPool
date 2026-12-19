import axios from 'axios'

import type { Vehicle, VehicleInput, VehicleUpdate } from '../types/vehicle.types'

// Limits that mirror the backend CreateVehicleDto.
export const MIN_YEAR = 1900
export const MAX_YEAR = 2100
export const MIN_SEATS = 1
export const MAX_SEATS = 50

// Form values stay as text while the visitor types.
export interface VehicleFormValues {
  make: string
  model: string
  color: string
  year: string
  licensePlate: string
  seats: string
}

export type VehicleFormErrors = Partial<Record<keyof VehicleFormValues, string>>

export const emptyVehicleForm: VehicleFormValues = {
  make: '',
  model: '',
  color: '',
  year: '',
  licensePlate: '',
  seats: '',
}

export function vehicleToFormValues(vehicle: Vehicle): VehicleFormValues {
  return {
    make: vehicle.make,
    model: vehicle.model,
    color: vehicle.color,
    year: String(vehicle.year),
    licensePlate: vehicle.licensePlate,
    seats: String(vehicle.seats),
  }
}

// Same rule as the backend: uppercase, single spaces, no outer spaces.
export function normalizePlate(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toUpperCase()
}

function checkText(value: string, label: string, max: number): string | undefined {
  const text = value.trim()

  if (!text) return `${label} is required.`
  if (text.length > max) return `${label} must be ${max} characters or fewer.`
}

/** Validate the form; an empty object means the values are acceptable. */
export function validateVehicleForm(values: VehicleFormValues): VehicleFormErrors {
  const errors: VehicleFormErrors = {}

  const make = checkText(values.make, 'Make', 50)
  const model = checkText(values.model, 'Model', 50)
  const color = checkText(values.color, 'Color', 30)
  if (make) errors.make = make
  if (model) errors.model = model
  if (color) errors.color = color

  const plate = normalizePlate(values.licensePlate)
  if (!plate) {
    errors.licensePlate = 'License plate is required.'
  } else if (plate.length > 20) {
    errors.licensePlate = 'License plate must be 20 characters or fewer.'
  } else if (!/^[A-Z0-9][A-Z0-9 -]*$/.test(plate)) {
    errors.licensePlate = 'Use only letters, numbers, spaces and hyphens.'
  }

  if (!/^\d{4}$/.test(values.year.trim()) ||
      Number(values.year) < MIN_YEAR || Number(values.year) > MAX_YEAR) {
    errors.year = `Enter a year between ${MIN_YEAR} and ${MAX_YEAR}.`
  }

  if (!/^\d+$/.test(values.seats.trim()) ||
      Number(values.seats) < MIN_SEATS || Number(values.seats) > MAX_SEATS) {
    errors.seats = `Enter a whole number from ${MIN_SEATS} to ${MAX_SEATS}.`
  }

  return errors
}

/** Convert validated form values into the API payload. */
export function toVehicleInput(values: VehicleFormValues): VehicleInput {
  return {
    make: values.make.trim(),
    model: values.model.trim(),
    color: values.color.trim(),
    year: Number(values.year),
    licensePlate: normalizePlate(values.licensePlate),
    seats: Number(values.seats),
  }
}

/** Only the fields that differ from the saved vehicle, so PATCH stays minimal. */
export function diffVehicle(vehicle: Vehicle, values: VehicleFormValues): VehicleUpdate {
  const next = toVehicleInput(values)
  const changes: VehicleUpdate = {}

  if (next.make !== vehicle.make) changes.make = next.make
  if (next.model !== vehicle.model) changes.model = next.model
  if (next.color !== vehicle.color) changes.color = next.color
  if (next.year !== vehicle.year) changes.year = next.year
  if (next.licensePlate !== vehicle.licensePlate) changes.licensePlate = next.licensePlate
  if (next.seats !== vehicle.seats) changes.seats = next.seats

  return changes
}

/** Turn backend and network failures into messages the driver can act on. */
export function getVehicleError(error: unknown): string {
  if (axios.isAxiosError<{ message?: string | string[] }>(error)) {
    if (!error.response) {
      return 'We could not reach the server. Check your internet connection and try again.'
    }

    const { status, data } = error.response
    const message = Array.isArray(data?.message) ? data.message[0] : data?.message

    if (status === 401) return 'Your session has expired. Please log in again.'
    if (status === 403) {
      return 'Only approved drivers can manage vehicles. If your application was just approved, log out and log in again.'
    }
    // Conflicts and validation errors carry a readable message from the backend.
    if ((status === 409 || status === 400 || status === 404) && message) return message
    if (status === 429) return 'Too many requests. Please wait a moment and try again.'
  }

  return 'Something went wrong. Please try again.'
}
