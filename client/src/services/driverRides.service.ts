import axios from 'axios'

import { api } from './api'

import type {
  DriverRide,
  RideConflict,
  RideInput,
  RideUpdate,
} from '../types/driverRide.types'

/**
 * Driver ride service.
 *
 * Every endpoint here requires a logged-in user with the driver role.
 */

// List the signed-in driver's own rides, latest departure first.
export const getMyRides = async (signal?: AbortSignal): Promise<DriverRide[]> => {
  const response = await api.get<DriverRide[]>('/rides/mine', { signal })

  return response.data
}

// Publish a ride. The response body is not needed: the list is reloaded afterwards.
export const createRide = async (input: RideInput): Promise<void> => {
  await api.post('/rides', input)
}

// Update only the supplied fields of a scheduled ride.
export const updateRide = async (id: string, changes: RideUpdate): Promise<void> => {
  await api.patch(`/rides/${id}`, changes)
}

// Cancel a scheduled ride (its active bookings are cancelled by the backend).
export const cancelRide = async (id: string): Promise<void> => {
  await api.post(`/rides/${id}/cancel`)
}

/**
 * Read the structured 409 the backend sends for duplicate, same-time and
 * nearby rides. Returns null for any other error.
 */
export function getRideConflict(error: unknown): RideConflict | null {
  if (!axios.isAxiosError<Partial<RideConflict>>(error)) return null

  const data = error.response?.data
  if (
    error.response?.status === 409 &&
    data &&
    (data.code === 'DUPLICATE_RIDE' ||
      data.code === 'SAME_TIME_CONFLICT' ||
      data.code === 'NEARBY_RIDES')
  ) {
    return {
      code: data.code,
      message: data.message ?? 'This ride conflicts with another ride of yours.',
      conflicts: Array.isArray(data.conflicts) ? data.conflicts : [],
    }
  }

  return null
}
