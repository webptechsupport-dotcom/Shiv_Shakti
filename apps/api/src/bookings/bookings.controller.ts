import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Post,
  UseGuards,
  UsePipes,
} from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import type { AuthUser } from "@shiv-shakti/types";
import { createBookingSchema } from "@shiv-shakti/validation";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { OptionalJwtAuthGuard } from "../common/guards/optional-jwt.guard";
import { ZodValidationPipe } from "../common/pipes/zod-validation.pipe";
import { BookingsService } from "./bookings.service";

@ApiTags("Bookings")
@Controller("bookings")
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  @UseGuards(OptionalJwtAuthGuard)
  @UsePipes(new ZodValidationPipe(createBookingSchema))
  createBooking(
    @Body()
    body: {
      holdId: string;
      holdToken: string;
      boardingStopId: string;
      droppingStopId: string;
      emergencyContact?: string;
      passengers: Array<{
        tripSeatId: string;
        fullName: string;
        age: number;
        gender: "MALE" | "FEMALE" | "OTHER";
        mobile: string;
        email: string;
      }>;
      acceptedTerms: true;
    },
    @CurrentUser() user?: AuthUser,
    @Headers("idempotency-key") idempotencyKey?: string
  ) {
    return this.bookingsService.createBooking(body, user?.id, idempotencyKey);
  }

  @Get()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  listMyBookings(@CurrentUser() user: AuthUser) {
    return this.bookingsService.listUserBookings(user.id);
  }

  @Get(":id")
  @UseGuards(OptionalJwtAuthGuard)
  getBooking(@Param("id") id: string, @CurrentUser() user?: AuthUser) {
    return this.bookingsService.getBookingById(id, user?.id);
  }

  @Post(":id/cancel")
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  cancelBooking(
    @Param("id") id: string,
    @CurrentUser() user: AuthUser,
    @Body() body: { reason?: string }
  ) {
    return this.bookingsService.cancelBooking(id, user.id, body?.reason);
  }
}
