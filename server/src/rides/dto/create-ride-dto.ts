import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  registerDecorator,
  type ValidationOptions,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// Remove surrounding whitespace from text values; other types are left for validation to reject.
const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

// Accept HH:mm and store HH:mm:ss so comparisons always use one format.
const normalizeTime = ({ value }: { value: unknown }) =>
  typeof value === 'string' && /^\d{2}:\d{2}$/.test(value.trim())
    ? `${value.trim()}:00`
    : trim({ value });

// True for a real calendar day written as YYYY-MM-DD (rejects 2026-02-30 and timestamps).
function isPlainDate(value: unknown): boolean {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function IsPlainDate(options?: ValidationOptions) {
  return (target: object, propertyName: string) =>
    registerDecorator({
      name: 'isPlainDate',
      target: target.constructor,
      propertyName,
      options: {
        message: 'departureDate must be a real date in YYYY-MM-DD format',
        ...options,
      },
      validator: { validate: isPlainDate },
    });
}

export class CreateRideDto {
  @ApiProperty({
    description: 'Starting location of the ride',
  })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  origin: string;

  @ApiProperty({
    description: 'Place where the ride ends.',
  })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  destination: string;

  @ApiProperty({
    description: 'Date on which the ride will depart',
    example: '2026-10-15',
    format: 'date',
  })
  @IsPlainDate()
  departureDate: string;

  @ApiProperty({
    description: 'Departure time of the ride',
  })
  @Transform(normalizeTime)
  @IsString()
  @IsNotEmpty()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/, {
    message: 'Departure time must use HH:mm or HH:mm:ss format',
  })
  departureTime: string;

  @ApiProperty({
    description: 'Number of passenger seats available for the ride',
    minimum: 1,
    maximum: 50,
  })
  @IsInt()
  @Min(1)
  @Max(50)
  availableSeats: number;

  @ApiProperty({
    description: 'Price charged for one passenger seat, with at most 2 decimals.',
    minimum: 0,
    maximum: 1000000,
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(1000000)
  pricePerSeat: number;

  @ApiProperty({
    description: 'ID of the vehicle that will be used for the ride',
  })
  @IsUUID()
  vehicleId: string;

  @ApiPropertyOptional({
    description:
      'Set to true to publish even though the driver has other rides close to this departure time.',
  })
  @IsOptional()
  @IsBoolean()
  acknowledgeOverlap?: boolean;
}
