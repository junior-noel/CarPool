import { Car, Pencil, Trash2, Users } from 'lucide-react'
import { useState } from 'react'

import { deleteVehicle } from '../../services/vehicles.service'
import type { Vehicle } from '../../types/vehicle.types'
import { getVehicleError } from '../../utils/vehicleForm'

interface VehicleCardProps {
  vehicle: Vehicle
  onEdit: (vehicle: Vehicle) => void
  onDeleted: (vehicle: Vehicle) => void
}

export default function VehicleCard({ vehicle, onEdit, onDeleted }: VehicleCardProps) {
  const [isConfirming, setIsConfirming] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState('')

  async function handleDelete() {
    try {
      setIsDeleting(true)
      setError('')
      await deleteVehicle(vehicle.id)
      onDeleted(vehicle)
    } catch (deleteError) {
      setError(getVehicleError(deleteError))
      setIsDeleting(false)
    }
  }

  return (
    <li className="card flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="flex items-center gap-2 text-lg font-bold text-foreground">
            <Car size={18} className="shrink-0 text-primary" aria-hidden="true" />
            <span className="break-words">
              {vehicle.year} {vehicle.make} {vehicle.model}
            </span>
          </h3>
          <p className="mt-1 text-sm text-muted">{vehicle.color}</p>
        </div>
        <span className="badge shrink-0">{vehicle.licensePlate}</span>
      </div>

      <p className="inline-flex items-center gap-1.5 text-sm text-muted">
        <Users size={15} aria-hidden="true" />
        {vehicle.seats} passenger {vehicle.seats === 1 ? 'seat' : 'seats'}
      </p>

      {error && (
        <p role="alert" className="rounded-control border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-sm text-danger">
          {error}
        </p>
      )}

      {isConfirming ? (
        <div role="group" aria-label={`Confirm deleting ${vehicle.make} ${vehicle.model}`} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-medium text-foreground">Delete this vehicle?</p>
          <div className="flex gap-3">
            <button type="button" className="btn-outline" disabled={isDeleting} onClick={() => setIsConfirming(false)}>
              Keep it
            </button>
            <button
              type="button"
              className="btn border border-danger/30 bg-danger/10 text-danger hover:bg-danger/20"
              disabled={isDeleting}
              onClick={handleDelete}
            >
              {isDeleting ? 'Deleting…' : 'Yes, delete'}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex gap-3">
          <button type="button" className="btn-outline" onClick={() => onEdit(vehicle)}>
            <Pencil size={15} aria-hidden="true" />
            Edit
          </button>
          <button
            type="button"
            className="btn-outline"
            onClick={() => {
              setError('')
              setIsConfirming(true)
            }}
          >
            <Trash2 size={15} aria-hidden="true" />
            Delete
          </button>
        </div>
      )}
    </li>
  )
}
