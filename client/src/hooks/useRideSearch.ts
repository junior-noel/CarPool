import axios from 'axios'
import { useCallback, useEffect, useState } from 'react'

import { searchRides } from '../services/rides.service'
import type {
  RideSearchFilters,
  RideSearchResponse,
} from '../types/ride.types'

type Settled =
  | { key: string; status: 'success'; data: RideSearchResponse }
  | { key: string; status: 'error'; message: string }

export type RideSearchState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; data: RideSearchResponse }

// Turn backend and network failures into messages a visitor can act on.
function getSearchError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return 'We could not reach the server. Check your internet connection and try again.'
    }
    if (error.response.status === 429) {
      return 'You are searching too quickly. Please wait a minute and try again.'
    }
    if (error.response.status === 400) {
      return 'Some search details are not valid. Adjust your search and try again.'
    }
  }

  return 'Something went wrong while searching for rides. Please try again.'
}

/**
 * Load rides for the given filters.
 *
 * Each change of filters cancels the previous request, so a slow old response
 * can never replace newer results. `retry` repeats the current search.
 */
export function useRideSearch(filters: RideSearchFilters): {
  state: RideSearchState
  retry: () => void
} {
  const { origin, destination, date, minSeats, page } = filters
  const [attempt, setAttempt] = useState(0)
  const [settled, setSettled] = useState<Settled | null>(null)

  const key = JSON.stringify([origin, destination, date, minSeats, page, attempt])

  useEffect(() => {
    const controller = new AbortController()

    searchRides({ origin, destination, date, minSeats, page }, controller.signal)
      .then((data) => setSettled({ key, status: 'success', data }))
      .catch((error: unknown) => {
        if (axios.isCancel(error)) return
        setSettled({ key, status: 'error', message: getSearchError(error) })
      })

    return () => controller.abort()
  }, [key, origin, destination, date, minSeats, page])

  const retry = useCallback(() => setAttempt((value) => value + 1), [])

  // Anything that does not belong to the current filters counts as loading.
  const state: RideSearchState =
    settled === null || settled.key !== key
      ? { status: 'loading' }
      : settled.status === 'success'
        ? { status: 'success', data: settled.data }
        : { status: 'error', message: settled.message }

  return { state, retry }
}
