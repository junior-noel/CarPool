import { foldAccents } from '../common/search/accent-fold.util.js';
import { departureTimestampMs } from '../common/time/time.util.js';

// A driver's existing ride, reduced to what conflict checks need.
export interface ExistingRide {
  id: string;
  origin: string;
  destination: string;
  departureDate: string;
  departureTime: string;
}

export interface RideSlot {
  origin: string;
  destination: string;
  departureDate: string;
  departureTime: string;
}

export interface RideConflicts {
  // Same route at exactly the same moment: an accidental duplicate.
  duplicate?: ExistingRide;
  // A different route at exactly the same moment: the driver cannot be in two places.
  sameTime?: ExistingRide;
  // Other rides close to the new departure; the driver may confirm anyway.
  nearby: ExistingRide[];
}

// Compare places ignoring case, accents and surrounding or repeated spaces.
export function normalizePlace(value: string): string {
  return foldAccents(value).trim().replace(/\s+/g, ' ').toLowerCase();
}

/**
 * Compare a new or edited ride with the driver's other active rides.
 * `windowMs` is how close two departures may be before the driver is warned.
 */
export function findRideConflicts(
  existingRides: ExistingRide[],
  slot: RideSlot,
  windowMs: number,
  timeZone: string,
): RideConflicts {
  const target = departureTimestampMs(
    slot.departureDate,
    slot.departureTime,
    timeZone,
  );
  const sameRoute = (ride: ExistingRide) =>
    normalizePlace(ride.origin) === normalizePlace(slot.origin) &&
    normalizePlace(ride.destination) === normalizePlace(slot.destination);

  const conflicts: RideConflicts = { nearby: [] };

  for (const ride of existingRides) {
    const distance = Math.abs(
      departureTimestampMs(ride.departureDate, ride.departureTime, timeZone) -
        target,
    );

    if (distance === 0) {
      if (sameRoute(ride)) conflicts.duplicate ??= ride;
      else conflicts.sameTime ??= ride;
    } else if (distance < windowMs) {
      conflicts.nearby.push(ride);
    }
  }

  return conflicts;
}
