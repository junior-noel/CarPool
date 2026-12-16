
/**
 * Ride types for the RideLink frontend.
 *
 * These interfaces mirror the response of the backend's public
 * GET /rides/search endpoint. Only fields the backend actually returns are
 * declared here; do not add ratings, photos, plates or durations until a
 * verified endpoint provides them.
 */

// Lifecycle states of a ride (see RideStatus in the backend ride entity).
// The search endpoint only returns rides that are still 'scheduled'.
export type RideStatus = 'scheduled' | 'ongoing' | 'completed' | 'cancelled'

// Public driver information exposed by the search endpoint.
export interface RideDriver {
  id: string
  firstName: string
}

// Public vehicle information exposed by the search endpoint.
export interface RideVehicle {
  model: string
  color: string
  // Total passenger seats of the vehicle (not the seats still available).
  capacity: number
}

// A single bookable ride returned by the search endpoint.
export interface RideSearchItem {
  id: string
  origin: string
  destination: string
  // Local departure day in YYYY-MM-DD format.
  departureDate: string
  // Local departure time in HH:mm:ss format.
  departureTime: string
  // Price for one seat, in the platform currency.
  pricePerSeat: number
  availableSeats: number
  status: RideStatus
  driver: RideDriver
  vehicle: RideVehicle
}

// Paginated response returned by GET /rides/search.
export interface RideSearchResponse {
  items: RideSearchItem[]
  total: number
  page: number
  limit: number
  // 0 when there are no matching rides.
  totalPages: number
}

/**
 * Search values the visitor can control.
 *
 * The property names match the backend query parameters exactly, so the same
 * names are used in the page URL (for example /?origin=Douala&minSeats=2).
 * Every field is optional; omitted fields do not filter the results.
 */
export interface RideSearchFilters {
  origin?: string
  destination?: string
  // Departure day in YYYY-MM-DD format.
  date?: string
  // Minimum number of seats that must still be available.
  minSeats?: number
  // 1-based page number.
  page?: number
}
