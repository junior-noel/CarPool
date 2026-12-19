import { Transform } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

// Remove surrounding whitespace from text values; leave other types for validation to reject.
const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

// Plates are stored uppercase with single spaces so "lt 123  aa" and "LT 123 AA" are the same plate.
const normalizePlate = ({ value }: { value: unknown }) =>
  typeof value === 'string'
    ? value.trim().replace(/\s+/g, ' ').toUpperCase()
    : value;

export class CreateVehicleDto {
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  make: string;

  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  model: string;

  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  color: string;

  @IsInt()
  @Min(1900)
  @Max(2100)
  year: number;

  @Transform(normalizePlate)
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  @Matches(/^[A-Z0-9][A-Z0-9 -]*$/, {
    message:
      'licensePlate may contain only letters, numbers, spaces and hyphens',
  })
  licensePlate: string;

  // Passenger seats, not counting the driver.
  @IsInt()
  @Min(1)
  @Max(50)
  seats: number;
}
