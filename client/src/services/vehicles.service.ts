import { api } from './api'

import type { Vehicle, VehicleInput, VehicleUpdate } from '../types/vehicle.types'

/**
 * Vehicle service.
 *
 * Every endpoint here requires a logged-in user with the driver role.
 */

// List the signed-in driver's own vehicles, newest first.
export const getMyVehicles = async (signal?: AbortSignal): Promise<Vehicle[]> => {
  const response = await api.get<Vehicle[]>('/vehicles/mine', { signal })

  return response.data
}

// Create a vehicle owned by the signed-in driver.
export const createVehicle = async (input: VehicleInput): Promise<Vehicle> => {
  const response = await api.post<Vehicle>('/vehicles', input)

  return response.data
}

// Update only the supplied fields of one of the driver's vehicles.
export const updateVehicle = async (
  id: string,
  changes: VehicleUpdate,
): Promise<Vehicle> => {
  const response = await api.patch<Vehicle>(`/vehicles/${id}`, changes)

  return response.data
}

// Delete a vehicle that has no ride history.
export const deleteVehicle = async (id: string): Promise<void> => {
  await api.delete(`/vehicles/${id}`)
}
