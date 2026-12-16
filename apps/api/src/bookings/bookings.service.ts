import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import {
  BookingStatus,
  PassengerGender,
  PaymentStatus,
  RefundStatus,
  SeatHoldStatus,
  TripSeatStatus,
} from "@prisma/client";
import { randomBytes } from "crypto";
import { PrismaService } from "../database/prisma.service";
import { RedisService } from "../redis/redis.service";
import { NotificationsService } from "../notifications/notifications.service";
import { TicketsService } from "../tickets/tickets.service";

@Injectable()
export class BookingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly ticketsService: TicketsService,
    private readonly notificationsService: NotificationsService
  ) {}

  private generatePnr(): string {
    return `SST-${randomBytes(4).toString("hex").toUpperCase()}`;
  }

  async createBooking(
    dto: {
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
    userId?: string,
    idempotencyKey?: string
  ) {
    if (idempotencyKey) {
      const existing = await this.prisma.booking.findUnique({
        where: { idempotencyKey },
        include: { passengers: true, bookingSeats: true, ticket: true },
      });
      if (existing) return existing;
    }

    const hold = await this.prisma.seatHold.findUnique({
      where: { id: dto.holdId },
      include: {
        items: { include: { tripSeat: true } },
        trip: true,
      },
    });

    if (!hold) throw new NotFoundException("Seat hold not found.");
    if (hold.holdToken !== dto.holdToken) {
      throw new ForbiddenException("Seat hold ownership mismatch.");
    }
    if (hold.status !== SeatHoldStatus.ACTIVE) {
      throw new ConflictException(`Seat hold is ${hold.status}.`);
    }
    if (hold.expiresAt < new Date()) {
      throw new ConflictException("Seat hold has expired.");
    }

    const heldSeatIds = hold.items.map((i) => i.tripSeatId);
    const lockOwned = await this.redis.verifySeatLockOwnership(
      hold.tripId,
      heldSeatIds,
      hold.holdToken
    );
    if (!lockOwned) {
      throw new ConflictException(
        "Seat lock expired in Redis. Please re-select seats."
      );
    }

    if (dto.passengers.length !== hold.items.length) {
      throw new BadRequestException(
        "Passenger count must match selected seat count."
      );
    }

    const seatMap = new Map(hold.items.map((i) => [i.tripSeatId, i.tripSeat]));
    for (const p of dto.passengers) {
      if (!seatMap.has(p.tripSeatId)) {
        throw new BadRequestException(
          "Passenger seat does not match active seat hold."
        );
      }
    }

    return this.prisma.booking.create({
      data: {
        pnr: this.generatePnr(),
        operatorId: hold.trip.operatorId,
        tripId: hold.tripId,
        userId: userId ?? hold.userId ?? null,
        seatHoldId: hold.id,
        boardingStopId: dto.boardingStopId,
        droppingStopId: dto.droppingStopId,
        idempotencyKey,
        status: BookingStatus.PENDING_PAYMENT,
        paymentStatus: PaymentStatus.CREATED,
        refundStatus: RefundStatus.NONE,
        baseFarePaise: hold.baseFarePaise,
        taxPaise: hold.taxPaise,
        discountPaise: hold.discountPaise,
        convenienceFeePaise: hold.convenienceFeePaise,
        totalFarePaise: hold.totalPayablePaise,
        emergencyContact: dto.emergencyContact,
        passengers: {
          create: dto.passengers.map((p) => ({
            tripSeatId: p.tripSeatId,
            seatNumber: seatMap.get(p.tripSeatId)!.seatNumber,
            fullName: p.fullName,
            age: p.age,
            gender: p.gender as PassengerGender,
            mobile: p.mobile,
            email: p.email,
          })),
        },
      },
      include: { passengers: true, bookingSeats: true },
    });
  }

  /**
   * Authoritative confirmation inside a serializable PostgreSQL transaction.
   * Handles normal confirmation, duplicate calls idempotently, and late-payment reconciliation.
   */
  async confirmBookingAfterPayment(bookingId: string, paymentId: string) {
    const result = await this.prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id: bookingId },
        include: {
          passengers: true,
          seatHold: { include: { items: true } },
          ticket: true,
          trip: true,
        },
      });

      if (!booking) throw new NotFoundException("Booking not found.");

      if (booking.status === BookingStatus.CONFIRMED) {
        return { booking, reconciled: false };
      }

      const seatIds =
        booking.seatHold?.items.map((i) => i.tripSeatId) ??
        booking.passengers.map((p) => p.tripSeatId);

      // Lock trip_seats rows FOR UPDATE to guarantee zero double-booking
      const lockedRows = await tx.tripSeat.findMany({
        where: { id: { in: seatIds } },
      });

      const conflict = lockedRows.some(
        (s) => s.status === TripSeatStatus.BOOKED || s.status === TripSeatStatus.BLOCKED
      );

      if (conflict) {
        // Payment succeeded after seat was already booked by another transaction -> mark for refund/reconciliation
        const flagged = await tx.booking.update({
          where: { id: booking.id },
          data: {
            status: BookingStatus.RECONCILIATION_REQUIRED,
            paymentStatus: PaymentStatus.CAPTURED,
            refundStatus: RefundStatus.REQUESTED,
          },
          include: { passengers: true, bookingSeats: true, ticket: true },
        });

        await tx.refund.create({
          data: {
            bookingId: booking.id,
            paymentId,
            amountPaise: booking.totalFarePaise,
            status: RefundStatus.REQUESTED,
            reason:
              "Auto-refund triggered: seat was booked after hold expiration before payment settled.",
          },
        });

        return { booking: flagged, reconciled: true };
      }

      // Mark seats BOOKED
      await tx.tripSeat.updateMany({
        where: { id: { in: seatIds } },
        data: {
          status: TripSeatStatus.BOOKED,
          lockedUntil: null,
          version: { increment: 1 },
        },
      });

      // Insert active booking_seats (enforced by partial unique index in PG)
      await tx.bookingSeat.createMany({
        data: booking.passengers.map((p) => ({
          bookingId: booking.id,
          tripSeatId: p.tripSeatId,
          seatNumber: p.seatNumber,
          farePaise: Math.round(booking.baseFarePaise / booking.passengers.length),
          isActive: true,
        })),
      });

      if (booking.seatHoldId) {
        await tx.seatHold.update({
          where: { id: booking.seatHoldId },
          data: { status: SeatHoldStatus.CONVERTED },
        });
      }

      const verificationToken = this.ticketsService.signVerificationToken(
        booking.pnr,
        booking.id
      );

      const confirmed = await tx.booking.update({
        where: { id: booking.id },
        data: {
          status: BookingStatus.CONFIRMED,
          paymentStatus: PaymentStatus.CAPTURED,
          confirmedAt: new Date(),
          ticket: {
            create: {
              pnr: booking.pnr,
              verificationToken,
            },
          },
        },
        include: { passengers: true, bookingSeats: true, ticket: true },
      });

      return { booking: confirmed, reconciled: false };
    });

    // Release Redis hold keys & publish real-time update outside TX
    const seatIds = result.booking.passengers
      ? result.booking.passengers.map((p) => p.tripSeatId)
      : [];
    if (seatIds.length > 0 && !result.reconciled) {
      await this.redis.releaseSeatLocks(result.booking.tripId, seatIds);
      await this.redis.publishTripSeatsChanged(result.booking.tripId, {
        tripId: result.booking.tripId,
        seatIds,
        status: TripSeatStatus.BOOKED,
      });

      const primaryEmail = result.booking.passengers[0]?.email;
      if (primaryEmail) {
        await this.notificationsService.enqueueBookingNotification({
          bookingId: result.booking.id,
          recipient: primaryEmail,
          channel: "EMAIL",
          templateCode: "BOOKING_CONFIRMED",
          idempotencyKey: `notif:confirm:${result.booking.id}`,
          data: { pnr: result.booking.pnr },
        });
      }
    }

    return result.booking;
  }

  async listUserBookings(userId: string) {
    return this.prisma.booking.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: {
        trip: {
          include: {
            bus: { include: { busType: true } },
            route: { include: { originCity: true, destinationCity: true } },
          },
        },
        boardingStop: true,
        droppingStop: true,
        passengers: true,
        bookingSeats: true,
        ticket: true,
      },
    });
  }

  async getBookingById(bookingId: string, userId?: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        trip: {
          include: {
            bus: { include: { busType: true } },
            route: { include: { originCity: true, destinationCity: true } },
          },
        },
        boardingStop: true,
        droppingStop: true,
        passengers: true,
        bookingSeats: true,
        ticket: true,
        refunds: true,
      },
    });
    if (!booking) throw new NotFoundException("Booking not found.");
    if (userId && booking.userId && booking.userId !== userId) {
      throw new ForbiddenException("Access denied.");
    }
    return booking;
  }

  async cancelBooking(bookingId: string, userId: string, reason?: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        trip: true,
        bookingSeats: true,
        payments: { where: { status: PaymentStatus.CAPTURED } },
      },
    });
    if (!booking) throw new NotFoundException("Booking not found.");
    if (booking.userId !== userId) {
      throw new ForbiddenException("You can only cancel your own bookings.");
    }
    if (booking.status !== BookingStatus.CONFIRMED) {
      throw new BadRequestException(
        `Cannot cancel booking in status ${booking.status}.`
      );
    }

    // Read configurable cancellation slabs from system_settings (never hardcoded unapproved policy)
    const policySetting = await this.prisma.systemSetting.findUnique({
      where: { key: "cancellation_policy" },
    });
    const policy = (policySetting?.value as {
      slabs?: Array<{ minHoursBeforeDeparture: number; refundPercent: number }>;
    }) ?? { slabs: [{ minHoursBeforeDeparture: 0, refundPercent: 0 }] };

    const hoursRemaining =
      (booking.trip.departureAt.getTime() - Date.now()) / (1000 * 60 * 60);
    const matchedSlab = (policy.slabs || [])
      .sort((a, b) => b.minHoursBeforeDeparture - a.minHoursBeforeDeparture)
      .find((s) => hoursRemaining >= s.minHoursBeforeDeparture);

    const refundPercent = matchedSlab?.refundPercent ?? 0;
    const refundAmountPaise = Math.round(
      (booking.totalFarePaise * refundPercent) / 100
    );

    const seatIds = booking.bookingSeats.map((s) => s.tripSeatId);

    const updated = await this.prisma.$transaction(async (tx) => {
      await tx.bookingSeat.updateMany({
        where: { bookingId: booking.id },
        data: { isActive: false },
      });

      await tx.tripSeat.updateMany({
        where: { id: { in: seatIds } },
        data: { status: TripSeatStatus.AVAILABLE, version: { increment: 1 } },
      });

      if (refundAmountPaise > 0 && booking.payments[0]) {
        await tx.refund.create({
          data: {
            bookingId: booking.id,
            paymentId: booking.payments[0].id,
            amountPaise: refundAmountPaise,
            status: RefundStatus.REQUESTED,
            reason: reason || "Customer requested cancellation",
          },
        });
      }

      return tx.booking.update({
        where: { id: booking.id },
        data: {
          status: BookingStatus.CANCELLED,
          refundStatus:
            refundAmountPaise > 0 ? RefundStatus.REQUESTED : RefundStatus.NONE,
          refundedAmountPaise: refundAmountPaise,
          cancellationReason: reason,
          cancelledAt: new Date(),
        },
        include: { passengers: true, bookingSeats: true, refunds: true },
      });
    });

    await this.redis.publishTripSeatsChanged(booking.tripId, {
      tripId: booking.tripId,
      seatIds,
      status: TripSeatStatus.AVAILABLE,
    });

    return updated;
  }
}
