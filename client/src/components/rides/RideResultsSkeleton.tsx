// Placeholder cards shown while a real search request is in flight.
export default function RideResultsSkeleton() {
  return (
    <ul aria-hidden="true" className="mt-5 space-y-4">
      {[0, 1, 2].map((item) => (
        <li key={item} className="card space-y-3">
          <div className="skeleton h-6 w-2/3" />
          <div className="skeleton h-4 w-1/2" />
          <div className="skeleton h-4 w-1/3" />
        </li>
      ))}
    </ul>
  )
}
