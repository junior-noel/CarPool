import axios from 'axios'
import { Plus, Route } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import DriverRideCard from '../../components/driverRides/DriverRideCard'
import RideForm from '../../components/driverRides/RideForm'
import { useAuth } from '../../hooks/useAuth'
import { getMyRides } from '../../services/driverRides.service'
import { getMyVehicles } from '../../services/vehicles.service'
import type { DriverRide } from '../../types/driverRide.types'
import type { Vehicle } from '../../types/vehicle.types'
import { getRideError } from '../../utils/rideForm'

type Editor = { mode: 'closed' } | { mode: 'create' } | { mode: 'edit'; ride: DriverRide }

const byDeparture = (a: DriverRide, b: DriverRide) =>
  `${a.departureDate}T${a.departureTime}`.localeCompare(`${b.departureDate}T${b.departureTime}`)

export default function MyRides() {
  const { user } = useAuth()
  const isDriver = user?.role?.toLowerCase() === 'driver'

  const [rides, setRides] = useState<DriverRide[] | null>(null)
  const [vehicles, setVehicles] = useState<Vehicle[] | null>(null)
  const [loadError, setLoadError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [editor, setEditor] = useState<Editor>({ mode: 'closed' })
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (!isDriver) return

    const controller = new AbortController()

    Promise.all([getMyRides(controller.signal), getMyVehicles(controller.signal)])
      .then(([rideList, vehicleList]) => {
        setRides(rideList)
        setVehicles(vehicleList)
        setLoadError('')
      })
      .catch((error: unknown) => {
        if (axios.isCancel(error)) return
        setLoadError(getRideError(error))
      })

    return () => controller.abort()
  }, [isDriver, attempt])

  // Active rides first, soonest departure on top; finished and cancelled rides below.
  const { upcoming, history } = useMemo(() => {
    const list = rides ?? []
    return {
      upcoming: list.filter((ride) => ride.status === 'scheduled' || ride.status === 'ongoing').sort(byDeparture),
      history: list.filter((ride) => ride.status === 'completed' || ride.status === 'cancelled').sort((a, b) => byDeparture(b, a)),
    }
  }, [rides])

  if (!isDriver) {
    return (
      <section className="card max-w-xl">
        <h1 className="text-xl font-bold text-foreground">My rides</h1>
        <p className="mt-2 text-sm text-muted">
          Only approved drivers can publish rides. If your driver application
          was just approved, log out and log in again to refresh your access.
        </p>
        <Link to="/dashboard" className="btn-outline mt-4">Back to dashboard</Link>
      </section>
    )
  }

  function reload(message: string) {
    setNotice(message)
    setEditor({ mode: 'closed' })
    setAttempt((value) => value + 1)
  }

  function openEditor(next: Editor) {
    setNotice('')
    setEditor(next)
  }

  const isLoading = rides === null && !loadError
  const hasVehicles = (vehicles?.length ?? 0) > 0

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">DRIVER TOOLS</p>
          <h1 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">My rides</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted sm:text-base">
            Publish the journeys you are making so passengers can find them.
          </p>
        </div>
        {editor.mode === 'closed' && !isLoading && !loadError && (
          hasVehicles ? (
            <button type="button" className="btn-primary" onClick={() => openEditor({ mode: 'create' })}>
              <Plus size={16} aria-hidden="true" />Publish a ride
            </button>
          ) : null
        )}
      </section>

      {notice && (
        <p role="status" className="rounded-control border border-success/30 bg-success/10 px-4 py-3 text-sm font-medium text-success">{notice}</p>
      )}

      {!isLoading && !loadError && !hasVehicles && (
        <div className="card flex flex-col items-start gap-3">
          <p className="font-semibold text-foreground">Add a vehicle before publishing a ride</p>
          <p className="text-sm text-muted">Every ride is linked to one of your vehicles.</p>
          <Link to="/dashboard/vehicles" className="btn-primary">Go to my vehicles</Link>
        </div>
      )}

      {editor.mode !== 'closed' && vehicles && (
        <RideForm
          key={editor.mode === 'edit' ? editor.ride.id : 'create'}
          vehicles={vehicles}
          ride={editor.mode === 'edit' ? editor.ride : undefined}
          onSaved={() => reload(editor.mode === 'edit' ? 'Ride updated.' : 'Ride published.')}
          onCancel={() => setEditor({ mode: 'closed' })}
        />
      )}

      {loadError ? (
        <div role="alert" className="flex flex-col items-start gap-3 rounded-control border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
          <p>{loadError}</p>
          <button type="button" className="btn-outline" onClick={() => { setLoadError(''); setAttempt((n) => n + 1) }}>Try again</button>
        </div>
      ) : isLoading ? (
        <div role="status" aria-live="polite">
          <p className="text-sm text-muted">Loading your rides…</p>
          <ul aria-hidden="true" className="mt-4 space-y-4">
            {[0, 1].map((item) => (
              <li key={item} className="card space-y-3">
                <div className="skeleton h-6 w-2/3" />
                <div className="skeleton h-4 w-1/2" />
                <div className="skeleton h-4 w-1/3" />
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <>
          {hasVehicles && upcoming.length === 0 && editor.mode === 'closed' && (
            <div className="card flex flex-col items-start gap-3">
              <Route size={28} className="text-primary" aria-hidden="true" />
              <p className="font-semibold text-foreground">You have no upcoming rides</p>
              <p className="text-sm text-muted">Publish your next journey so passengers can request a seat.</p>
              <button type="button" className="btn-primary" onClick={() => openEditor({ mode: 'create' })}>
                <Plus size={16} aria-hidden="true" />Publish a ride
              </button>
            </div>
          )}

          {upcoming.length > 0 && (
            <section aria-labelledby="upcoming-rides">
              <h2 id="upcoming-rides" className="mb-3 text-lg font-bold text-foreground">Upcoming</h2>
              <ul className="space-y-4">
                {upcoming.map((ride) => (
                  <DriverRideCard key={ride.id} ride={ride} onEdit={(selected) => openEditor({ mode: 'edit', ride: selected })} onCancelled={() => reload('Ride cancelled.')} />
                ))}
              </ul>
            </section>
          )}

          {history.length > 0 && (
            <section aria-labelledby="past-rides">
              <h2 id="past-rides" className="mb-3 text-lg font-bold text-foreground">Past and cancelled</h2>
              <ul className="space-y-4">
                {history.map((ride) => (
                  <DriverRideCard key={ride.id} ride={ride} onEdit={() => undefined} onCancelled={() => undefined} />
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  )
}
