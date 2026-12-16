import { Module } from '@nestjs/common';
import { RidesController } from './rides.controller.js';
import { RidesService } from './rides.service.js';
import { PassportModule } from '@nestjs/passport';
import { ThrottlerModule } from '@nestjs/throttler';
import { Ride } from './ride.entity.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from '../users/user.module.js';
import { Vehicle } from '../vehicles/vehicle.entity.js';
import { Booking } from '../bookings/booking.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Ride, Vehicle, Booking]),
    UserModule,
    // Provides Passport configuration required by JwtAuthGuard.
    PassportModule.register({
      defaultStrategy: 'jwt',
    }),
    // ThrottlerGuard on the public search route needs its own throttler
    // providers in this module. The route sets its own limit through @Throttle,
    // so this default only applies to routes that opt in to ThrottlerGuard.
    ThrottlerModule.forRoot([{ ttl: 60 * 1000, limit: 60 }]),
  ],

  controllers: [RidesController],
  providers: [RidesService],
})
export class RidesModule {}
