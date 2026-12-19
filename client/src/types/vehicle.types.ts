/**
 * Vehicle types for the CarPool frontend.
 *
 * They mirror the backend Vehicle entity as returned by GET /vehicles/mine,
 * POST /vehicles and PATCH /vehicles/:id. The owner is never returned.
 */
export interface Vehicle {
  id: string
  make: string
  model: string
  color: string
  year: number
  // Stored uppercase with single spaces, e.g. "LT 123 AA".
  licensePlate: string
  // Passenger seats, not counting the driver.
  seats: number
  createdAt: string
  updatedAt: string
}

// Values accepted when creating a vehicle (matches the backend CreateVehicleDto).
export interface VehicleInput {
  make: string
  model: string
  color: string
  year: number
  licensePlate: string
  seats: number
}

// PATCH accepts any subset of the creation fields.
export type VehicleUpdate = Partial<VehicleInput>
