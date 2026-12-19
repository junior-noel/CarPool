import { Save, X } from 'lucide-react'
import { useId, useRef, useState, type FormEvent } from 'react'

import { createVehicle, updateVehicle } from '../../services/vehicles.service'
import type { Vehicle } from '../../types/vehicle.types'
import {
  MAX_SEATS,
  MAX_YEAR,
  MIN_SEATS,
  MIN_YEAR,
  diffVehicle,
  emptyVehicleForm,
  getVehicleError,
  toVehicleInput,
  validateVehicleForm,
  vehicleToFormValues,
  type VehicleFormErrors,
  type VehicleFormValues,
} from '../../utils/vehicleForm'

interface VehicleFormProps {
  // When given, the form edits this vehicle; otherwise it creates a new one.
  vehicle?: Vehicle
  onSaved: (vehicle: Vehicle) => void
  onCancel: () => void
}

export default function VehicleForm({ vehicle, onSaved, onCancel }: VehicleFormProps) {
  const fieldId = useId()
  const formRef = useRef<HTMLFormElement>(null)
  const [values, setValues] = useState<VehicleFormValues>(
    vehicle ? vehicleToFormValues(vehicle) : emptyVehicleForm,
  )
  const [errors, setErrors] = useState<VehicleFormErrors>({})
  const [formError, setFormError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  function setValue(name: keyof VehicleFormValues, value: string) {
    setValues((current) => ({ ...current, [name]: value }))
    // Clear a field's message as soon as the driver starts correcting it.
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving) return

    setFormError('')
    const found = validateVehicleForm(values)
    setErrors(found)

    const firstInvalid = Object.keys(found)[0]
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus()
      return
    }

    try {
      setIsSaving(true)

      if (vehicle) {
        const changes = diffVehicle(vehicle, values)
        if (Object.keys(changes).length === 0) {
          setFormError('You have not changed anything yet.')
          return
        }
        onSaved(await updateVehicle(vehicle.id, changes))
      } else {
        onSaved(await createVehicle(toVehicleInput(values)))
      }
    } catch (error) {
      setFormError(getVehicleError(error))
    } finally {
      setIsSaving(false)
    }
  }

  // Shared markup for a labelled text-like field.
  function field(
    name: keyof VehicleFormValues,
    label: string,
    props: {
      placeholder?: string
      inputMode?: 'numeric'
      maxLength?: number
      hint?: string
      className?: string
    } = {},
  ) {
    const id = `${fieldId}-${name}`
    const errorId = `${id}-error`
    const hintId = `${id}-hint`
    const describedBy = [errors[name] ? errorId : '', props.hint ? hintId : '']
      .filter(Boolean)
      .join(' ')

    return (
      <div className={props.className}>
        <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-muted">
          {label}
        </label>
        <input
          id={id}
          name={name}
          className="input min-h-12"
          value={values[name]}
          placeholder={props.placeholder}
          inputMode={props.inputMode}
          maxLength={props.maxLength}
          autoComplete="off"
          aria-invalid={Boolean(errors[name])}
          aria-describedby={describedBy || undefined}
          onChange={(event) => setValue(name, event.target.value)}
        />
        {props.hint && !errors[name] && (
          <p id={hintId} className="mt-1 text-xs text-muted">{props.hint}</p>
        )}
        {errors[name] && (
          <p id={errorId} className="mt-1 text-xs font-medium text-danger">{errors[name]}</p>
        )}
      </div>
    )
  }

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={handleSubmit}
      aria-label={vehicle ? 'Edit vehicle' : 'Add a vehicle'}
      className="card grid gap-4 sm:grid-cols-2"
    >
      <h2 className="text-lg font-bold text-foreground sm:col-span-2">
        {vehicle ? `Edit ${vehicle.make} ${vehicle.model}` : 'Add a vehicle'}
      </h2>

      {field('make', 'Make', { placeholder: 'Toyota', maxLength: 50 })}
      {field('model', 'Model', { placeholder: 'Corolla', maxLength: 50 })}
      {field('year', 'Year', { placeholder: `${MIN_YEAR}–${MAX_YEAR}`, inputMode: 'numeric', maxLength: 4 })}
      {field('color', 'Color', { placeholder: 'Silver', maxLength: 30 })}
      {field('licensePlate', 'License plate', {
        placeholder: 'LT 123 AA',
        maxLength: 20,
        hint: 'Saved in capital letters. Each plate can be registered once.',
      })}
      {field('seats', 'Passenger seats', {
        placeholder: `${MIN_SEATS}–${MAX_SEATS}`,
        inputMode: 'numeric',
        maxLength: 2,
        hint: 'Not counting the driver.',
      })}

      {formError && (
        <p role="alert" className="rounded-control border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-sm text-danger sm:col-span-2">
          {formError}
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 sm:col-span-2 sm:flex-row sm:justify-end">
        <button type="button" className="btn-outline" onClick={onCancel} disabled={isSaving}>
          <X size={16} aria-hidden="true" />
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={isSaving}>
          <Save size={16} aria-hidden="true" />
          {isSaving ? 'Saving…' : vehicle ? 'Save changes' : 'Add vehicle'}
        </button>
      </div>
    </form>
  )
}
