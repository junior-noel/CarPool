
import type { RideSearchFilters } from '../types/ride.types'

/**
 * Helpers that convert between the page URL (URLSearchParams) and the ride
 * search filters.
 *
 * The URL is the single source of truth for a search. Anyone can edit it by
 * hand, so every value is validated here before it reaches the API. This
 * prevents avoidable 400 responses from the backend's strict validation.
 * It does not replace backend validation, which remains authoritative.
 */

// Number of rides requested per page. The backend allows 1-50 (default 20).
export const RIDE_SEARCH_PAGE_SIZE = 12

// Limits that mirror the backend SearchRidesDto.
const MAX_TEXT_LENGTH = 100
const MIN_SEATS = 1
const MAX_SEATS = 50

// Read origin/destination text; blank values mean "no filter".
function cleanText(value: string | null): string | undefined {
  if (value === null) return undefined

  // Truncate instead of rejecting so an over-long pasted value still searches.
  const text = value.trim().slice(0, MAX_TEXT_LENGTH).trim()

  return text.length > 0 ? text : undefined
}

// Accept only real calendar dates written as YYYY-MM-DD.
function cleanDate(value: string | null): string | undefined {
  if (value === null || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined

  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))

  // Rejects impossible dates such as 2026-02-30, which JavaScript would roll over.
  const isRealDate =
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day

  return isRealDate ? value : undefined
}

// Accept only whole numbers (no signs, decimals or spaces) inside a range.
function cleanInteger(
  value: string | null,
  min: number,
  max: number,
): number | undefined {
  if (value === null || !/^\d+$/.test(value)) return undefined

  const number = Number(value)

  return number >= min && number <= max ? number : undefined
}

/**
 * Convert the URL query string into validated search filters.
 * Invalid or missing values are simply left out of the result.
 */
export function parseRideSearchParams(
  params: URLSearchParams,
): RideSearchFilters {
  const page = cleanInteger(params.get('page'), 1, Number.MAX_SAFE_INTEGER)

  return {
    origin: cleanText(params.get('origin')),
    destination: cleanText(params.get('destination')),
    date: cleanDate(params.get('date')),
    minSeats: cleanInteger(params.get('minSeats'), MIN_SEATS, MAX_SEATS),
    page,
  }
}

/**
 * Convert search filters into a clean query string for the page URL.
 * Empty values and defaults (page 1, one seat) are omitted so shared links
 * stay short.
 */
export function toRideSearchParams(
  filters: RideSearchFilters,
): URLSearchParams {
  const params = new URLSearchParams()

  const origin = cleanText(filters.origin ?? null)
  const destination = cleanText(filters.destination ?? null)
  const date = cleanDate(filters.date ?? null)

  if (origin) params.set('origin', origin)
  if (destination) params.set('destination', destination)
  if (date) params.set('date', date)

  if (
    filters.minSeats !== undefined &&
    Number.isInteger(filters.minSeats) &&
    filters.minSeats > MIN_SEATS &&
    filters.minSeats <= MAX_SEATS
  ) {
    params.set('minSeats', String(filters.minSeats))
  }

  if (
    filters.page !== undefined &&
    Number.isInteger(filters.page) &&
    filters.page > 1
  ) {
    params.set('page', String(filters.page))
  }

  return params
}

/**
 * True when the visitor has chosen at least one search value.
 * Used to decide whether to show results or the default homepage content.
 */
export function hasRideSearch(filters: RideSearchFilters): boolean {
  return Boolean(
    filters.origin ||
      filters.destination ||
      filters.date ||
      (filters.minSeats !== undefined && filters.minSeats > MIN_SEATS),
  )
}
