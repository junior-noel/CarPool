import axios from 'axios'
import { CarFront, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import VehicleCard from '../../components/vehicles/VehicleCard'
import VehicleForm from '../../components/vehicles/VehicleForm'
import { useAuth } from '../../hooks/useAuth'
import { getMyVehicles } from '../../services/vehicles.service'
import type { Vehicle } from '../../types/vehicle.types'
import { getVehicleError } from '../../utils/vehicleForm'

type Editor = { mode: 'closed' } | { mode: 'create' } | { mode: 'edit'; vehicle: Vehicle }

export default function Vehicles() {
  const { user } = useAuth()
  const isDriver = user?.role?.toLowerCase() === 'driver'

  const [vehicles, setVehicles] = useState<Vehicle[] | null>(null)
  const [loadError, setLoadError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [editor, setEditor] = useState<Editor>({ mode: 'closed' })
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (!isDriver) return

    const controller = new AbortController()

    getMyVehicles(controller.signal)
      .then((list) => {
        setVehicles(list)
        setLoadError('')
      })
      .catch((error: unknown) => {
        if (axios.isCancel(error)) return
        setLoadError(getVehicleError(error))
      })

    return () => controller.abort()
  }, [isDriver, attempt])

  if (!isDriver) {
    return (
      <section className="card max-w-xl">
        <h1 className="text-xl font-bold text-foreground">Vehicles</h1>
        <p className="mt-2 text-sm text-muted">
          Only approved drivers can manage vehicles. If your driver application
          was just approved, log out and log in again to refresh your access.
        </p>
        <Link to="/dashboard" className="btn-outline mt-4">Back to dashboard</Link>
      </section>
    )
  }

  function handleSaved(saved: Vehicle) {
    setVehicles((current) => {
      const list = current ?? []
      return editor.mode === 'edit'
        ? list.map((item) => (item.id === saved.id ? saved : item))
        : [saved, ...list]
    })
    setNotice(editor.mode === 'edit' ? 'Vehicle updated.' : 'Vehicle added.')
    setEditor({ mode: 'closed' })
  }

  function handleDeleted(removed: Vehicle) {
    setVehicles((current) => (current ?? []).filter((item) => item.id !== removed.id))
    setNotice('Vehicle deleted.')
  }

  function openEditor(next: Editor) {
    setNotice('')
    setEditor(next)
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">DRIVER TOOLS</p>
          <h1 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">My vehicles</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted sm:text-base">
            Register the vehicles you drive. You will choose one when you publish a ride.
          </p>
        </div>
        {editor.mode === 'closed' && (
          <button type="button" className="btn-primary" onClick={() => openEditor({ mode: 'create' })}>
            <Plus size={16} aria-hidden="true" />
            Add vehicle
          </button>
        )}
      </section>

      {notice && (
        <p role="status" className="rounded-control border border-success/30 bg-success/10 px-4 py-3 text-sm font-medium text-success">
          {notice}
        </p>
      )}

      {editor.mode !== 'closed' && (
        <VehicleForm
          key={editor.mode === 'edit' ? editor.vehicle.id : 'create'}
          vehicle={editor.mode === 'edit' ? editor.vehicle : undefined}
          onSaved={handleSaved}
          onCancel={() => setEditor({ mode: 'closed' })}
        />
      )}

      {loadError ? (
        <div role="alert" className="flex flex-col items-start gap-3 rounded-control border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
          <p>{loadError}</p>
          <button type="button" className="btn-outline" onClick={() => { setLoadError(''); setAttempt((n) => n + 1) }}>
            Try again
          </button>
        </div>
      ) : vehicles === null ? (
        <div role="status" aria-live="polite">
          <p className="text-sm text-muted">Loading your vehicles…</p>
          <ul aria-hidden="true" className="mt-4 grid gap-4 sm:grid-cols-2">
            {[0, 1].map((item) => (
              <li key={item} className="card space-y-3">
                <div className="skeleton h-6 w-2/3" />
                <div className="skeleton h-4 w-1/3" />
                <div className="skeleton h-4 w-1/2" />
              </li>
            ))}
          </ul>
        </div>
      ) : vehicles.length === 0 ? (
        editor.mode === 'closed' && (
          <div className="card flex flex-col items-start gap-3">
            <CarFront size={28} className="text-primary" aria-hidden="true" />
            <p className="font-semibold text-foreground">You have no vehicles yet</p>
            <p className="text-sm text-muted">Add your first vehicle to start publishing rides.</p>
            <button type="button" className="btn-primary" onClick={() => openEditor({ mode: 'create' })}>
              <Plus size={16} aria-hidden="true" />
              Add vehicle
            </button>
          </div>
        )
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {vehicles.map((vehicle) => (
            <VehicleCard
              key={vehicle.id}
              vehicle={vehicle}
              onEdit={(selected) => openEditor({ mode: 'edit', vehicle: selected })}
              onDeleted={handleDeleted}
            />
          ))}
        </ul>
      )}
    </div>
  )
}
