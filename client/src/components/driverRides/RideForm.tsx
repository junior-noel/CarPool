import { Save, X } from 'lucide-react'
import { useId, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'

import {
  createRide,
  getRideConflict,
  updateRide,
} from '../../services/driverRides.service'
import type { DriverRide, RideConflict } from '../../types/driverRide.types'
import type { Vehicle } from '../../types/vehicle.types'
import { formatRideDate, formatRideTime } from '../../utils/rideFormat'
import {
  MAX_DAYS_AHEAD,
  diffRide,
  emptyRideForm,
  getRideError,
  localDateIso,
  rideToFormValues,
  toRideInput,
  validateRideForm,
  type RideFormErrors,
  type RideFormValues,
} from '../../utils/rideForm'

interface RideFormProps {
  vehicles: Vehicle[]
  // When given, the form edits this ride; otherwise it publishes a new one.
  ride?: DriverRide
  onSaved: () => void
  onCancel: () => void
}

export default function RideForm({ vehicles, ride, onSaved, onCancel }: RideFormProps) {
  const fieldId = useId()
  const formRef = useRef<HTMLFormElement>(null)
  const [values, setValues] = useState<RideFormValues>(
    ride ? rideToFormValues(ride) : emptyRideForm(vehicles),
  )
  const [errors, setErrors] = useState<RideFormErrors>({})
  const [formError, setFormError] = useState('')
  const [conflict, setConflict] = useState<RideConflict | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  // The ride's current vehicle may no longer be in the list (for example if it failed to load).
  const vehicleOptions =
    ride && !vehicles.some((item) => item.id === ride.vehicle.id)
      ? [{ ...ride.vehicle, year: 0, createdAt: '', updatedAt: '' } as Vehicle, ...vehicles]
      : vehicles

  function setValue(name: keyof RideFormValues, value: string) {
    setValues((current) => {
      const next = { ...current, [name]: value }
      // A different vehicle changes how many seats can be offered.
      if (name === 'vehicleId') {
        const vehicle = vehicleOptions.find((item) => item.id === value)
        if (vehicle) next.availableSeats = String(vehicle.seats)
      }
      return next
    })
    setErrors((current) => ({ ...current, [name]: undefined }))
    // Changing anything invalidates the previous conflict answer.
    setConflict(null)
    setFormError('')
  }

  async function submit(acknowledgeOverlap: boolean) {
    if (isSaving) return

    setFormError('')
    const found = validateRideForm(values, vehicleOptions, ride?.departureDate)
    setErrors(found)

    const firstInvalid = Object.keys(found)[0]
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus()
      return
    }

    try {
      setIsSaving(true)

      if (ride) {
        const changes = diffRide(ride, values)
        if (Object.keys(changes).length === 0) {
          setFormError('You have not changed anything yet.')
          return
        }
        await updateRide(ride.id, acknowledgeOverlap ? { ...changes, acknowledgeOverlap } : changes)
      } else {
        await createRide(
          acknowledgeOverlap ? { ...toRideInput(values), acknowledgeOverlap } : toRideInput(values),
        )
      }

      onSaved()
    } catch (error) {
      const found409 = getRideConflict(error)
      if (found409) setConflict(found409)
      else setFormError(getRideError(error))
    } finally {
      setIsSaving(false)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void submit(false)
  }

  // Shared markup for a labelled field.
  function field(
    name: keyof RideFormValues,
    label: string,
    control: (props: Record<string, unknown>) => React.ReactNode,
    hint?: string,
    className?: string,
  ) {
    const id = `${fieldId}-${name}`
    const describedBy = [errors[name] ? `${id}-error` : '', hint ? `${id}-hint` : '']
      .filter(Boolean)
      .join(' ')

    return (
      <div className={className}>
        <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-muted">{label}</label>
        {control({
          id,
          name,
          'aria-invalid': Boolean(errors[name]),
          'aria-describedby': describedBy || undefined,
        })}
        {hint && !errors[name] && <p id={`${id}-hint`} className="mt-1 text-xs text-muted">{hint}</p>}
        {errors[name] && <p id={`${id}-error`} className="mt-1 text-xs font-medium text-danger">{errors[name]}</p>}
      </div>
    )
  }

  const text = (name: keyof RideFormValues, placeholder: string, extra: Record<string, unknown> = {}) =>
    (props: Record<string, unknown>) => (
      <input
        {...props}
        {...extra}
        className="input min-h-12"
        value={values[name]}
        placeholder={placeholder}
        autoComplete="off"
        onChange={(event) => setValue(name, event.target.value)}
      />
    )

  const canOverride = conflict?.code === 'NEARBY_RIDES'

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={handleSubmit}
      aria-label={ride ? 'Edit ride' : 'Publish a ride'}
      className="card grid gap-4 sm:grid-cols-2"
    >
      <h2 className="text-lg font-bold text-foreground sm:col-span-2">
        {ride ? `Edit ride to ${ride.destination}` : 'Publish a ride'}
      </h2>

      {field('origin', 'From', text('origin', 'Departure town', { maxLength: 100 }))}
      {field('destination', 'To', text('destination', 'Destination', { maxLength: 100 }))}
      {field('departureDate', 'Date', (props) => (
        <input
          {...props}
          type="date"
          className="input min-h-12"
          value={values.departureDate}
          min={localDateIso()}
          max={localDateIso(MAX_DAYS_AHEAD)}
          onChange={(event) => setValue('departureDate', event.target.value)}
        />
      ), 'Up to 6 months ahead.')}
      {field('departureTime', 'Time', (props) => (
        <input
          {...props}
          type="time"
          className="input min-h-12"
          value={values.departureTime}
          onChange={(event) => setValue('departureTime', event.target.value)}
        />
      ))}
      {field('vehicleId', 'Vehicle', (props) => (
        <select
          {...props}
          className="input min-h-12"
          value={values.vehicleId}
          onChange={(event) => setValue('vehicleId', event.target.value)}
        >
          {vehicleOptions.map((vehicle) => (
            <option key={vehicle.id} value={vehicle.id}>
              {vehicle.make} {vehicle.model} · {vehicle.licensePlate} · {vehicle.seats} {vehicle.seats === 1 ? 'seat' : 'seats'}
            </option>
          ))}
        </select>
      ), undefined, 'sm:col-span-2')}
      {field('availableSeats', 'Seats offered', text('availableSeats', '1', { inputMode: 'numeric', maxLength: 2 }),
        'Passenger seats, not counting you.')}
      {field('pricePerSeat', 'Price per seat (FCFA)', text('pricePerSeat', '2500', { inputMode: 'numeric', maxLength: 7 }),
        'Whole francs.')}

      {conflict && (
        <div role="alert" className="rounded-control border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-foreground sm:col-span-2">
          <p className="font-semibold">{conflict.message}</p>
          {conflict.conflicts.length > 0 && (
            <ul className="mt-2 space-y-1 text-muted">
              {conflict.conflicts.map((other) => (
                <li key={other.id}>
                  {other.origin} → {other.destination}, {formatRideDate(other.departureDate)} at {formatRideTime(other.departureTime)}
                </li>
              ))}
            </ul>
          )}
          {canOverride && (
            <button type="button" className="btn-outline mt-3" disabled={isSaving} onClick={() => void submit(true)}>
              {ride ? 'Save anyway' : 'Publish anyway'}
            </button>
          )}
        </div>
      )}

      {formError && (
        <p role="alert" className="rounded-control border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-sm text-danger sm:col-span-2">
          {formError}
        </p>
      )}

      {vehicles.length === 0 && (
        <p className="text-sm text-muted sm:col-span-2">
          You need a vehicle first. <Link to="/dashboard/vehicles" className="font-semibold text-primary hover:underline">Add a vehicle</Link>
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 sm:col-span-2 sm:flex-row sm:justify-end">
        <button type="button" className="btn-outline" onClick={onCancel} disabled={isSaving}>
          <X size={16} aria-hidden="true" />
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={isSaving || vehicleOptions.length === 0}>
          <Save size={16} aria-hidden="true" />
          {isSaving ? 'Saving…' : ride ? 'Save changes' : 'Publish ride'}
        </button>
      </div>
    </form>
  )
}
