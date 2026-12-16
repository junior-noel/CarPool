
import { api } from './api'

import type { RideSearchResponse, RideSearchFilters } from '../types/ride.types'
import { RIDE_SEARCH_PAGE_SIZE } from '../utils/rideSearchParams'

/**
 * Ride service.
 *
 * Contains the frontend requests related to discovering rides.
 */

// Search scheduled, future rides with free seats.
//
// GET /rides/search is public, so it works for logged-out visitors. The shared
// Axios client still attaches a saved token when one exists; the backend
// ignores it for this route, so an expired token cannot break a search.
//
// Pass an AbortSignal so a component can cancel an outdated request, for
// example when the visitor changes the search or leaves the page.
export const searchRides = async (
  filters: RideSearchFilters,
  signal?: AbortSignal,
): Promise<RideSearchResponse> => {
  const response = await api.get<RideSearchResponse>('/rides/search', {
    // Axios leaves out undefined values, so only chosen filters are sent.
    params: {
      origin: filters.origin,
      destination: filters.destination,
      date: filters.date,
      minSeats: filters.minSeats,
      page: filters.page,
      limit: RIDE_SEARCH_PAGE_SIZE,
    },
    signal,
  })

  return response.data
}
