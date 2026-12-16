import { AlertCircle, ChevronLeft, ChevronRight, SearchX } from 'lucide-react'

import { useRideSearch } from '../../hooks/useRideSearch'
import type { RideSearchFilters } from '../../types/ride.types'
import RideCard from './RideCard'
import RideResultsSkeleton from './RideResultsSkeleton'

interface RideResultsProps {
  filters: RideSearchFilters
  onPageChange: (page: number) => void
}

export default function RideResults({ filters, onPageChange }: RideResultsProps) {
  const { state, retry } = useRideSearch(filters)

  if (state.status === 'loading') {
    return (
      <div role="status" aria-live="polite">
        <p className="mt-4 text-sm text-muted">Searching for rides…</p>
        <RideResultsSkeleton />
      </div>
    )
  }

  if (state.status === 'error') {
    return (
      <div role="alert" className="mt-5 flex flex-col items-start gap-3 rounded-control border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
        <p className="flex items-start gap-2">
          <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
          {state.message}
        </p>
        <button type="button" className="btn-outline" onClick={retry}>
          Try again
        </button>
      </div>
    )
  }

  const { items, total, page, totalPages } = state.data

  // A hand-edited ?page= beyond the last page returns no items although rides exist.
  if (items.length === 0 && total > 0) {
    return (
      <div role="status" className="mt-5 text-sm text-muted">
        <p>This page does not exist for your search.</p>
        <button type="button" className="btn-outline mt-3" onClick={() => onPageChange(1)}>
          Go to the first page
        </button>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div role="status" className="mt-5 flex flex-col items-start gap-2">
        <p className="flex items-center gap-2 font-semibold text-foreground">
          <SearchX size={18} aria-hidden="true" />
          No rides match your search
        </p>
        <p className="text-sm text-muted">
          Try removing the date, lowering the number of seats, or searching a
          nearby town.
        </p>
      </div>
    )
  }

  return (
    <div>
      <p role="status" className="mt-4 text-sm font-semibold text-foreground">
        {total} {total === 1 ? 'ride' : 'rides'} found
      </p>

      <ul className="mt-4 space-y-4">
        {items.map((ride) => (
          <RideCard key={ride.id} ride={ride} />
        ))}
      </ul>

      {totalPages > 1 && (
        <nav aria-label="Search results pages" className="mt-6 flex items-center justify-between gap-3">
          <button
            type="button"
            className="btn-outline"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            <ChevronLeft size={16} aria-hidden="true" />
            Previous
          </button>
          <span className="text-sm text-muted" aria-current="page">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            className="btn-outline"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            Next
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </nav>
      )}
    </div>
  )
}
