import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { SeatHoldStatus, TripSeatStatus } from "@prisma/client";
import { randomBytes } from "crypto";
import { PrismaService } from "../database/prisma.service";
import { RedisService } from "../redis/redis.service";

@Injectable()
export class SeatHoldsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly configService: ConfigService
  ) {}

  async createHold(
    dto: { tripId: string; tripSeatIds: string[]; discountCode?: string },
    userId?: string,
    idempotencyKey?: string
  ) {
    if (idempotencyKey) {
      const existing = await this.prisma.seatHold.findUnique({
        where: { idempotencyKey },
        include: { items: { include: { tripSeat: true } } },
      });
      if (existing) {
        return this.formatHoldResponse(existing);
      }
    }

    const ttlSeconds =
      this.configService.get<number>("seatHoldTtlSeconds") || 600;
    const maxSeats =
      this.configService.get<number>("maxSeatsPerBooking") || 6;

    const uniqueSeatIds = Array.from(new Set(dto.tripSeatIds));
    if (uniqueSeatIds.length === 0 || uniqueSeatIds.length > maxSeats) {
      throw new BadRequestException(
        `Select between 1 and ${maxSeats} seats.`
      );
    }

    const trip = await this.prisma.trip.findUnique({
      where: { id: dto.tripId },
    });
    if (!trip) throw new NotFoundException("Trip not found.");

    const holdToken = randomBytes(24).toString("hex");
    const expiresAt = new Date(Date.now() + ttlSeconds * 1000);

    // 1. Atomic Redis multi-key lock acquisition
    const locked = await this.redis.acquireSeatLocks(
      dto.tripId,
      uniqueSeatIds,
      holdToken,
      ttlSeconds
    );
    if (!locked) {
      throw new ConflictException(
        "One or more selected seats are temporarily locked or unavailable."
      );
    }

    try {
      // 2. Authoritative PostgreSQL transaction
      const hold = await this.prisma.$transaction(async (tx) => {
        // Release any stale expired locks on these seats first
        await tx.tripSeat.updateMany({
          where: {
            id: { in: uniqueSeatIds },
            status: TripSeatStatus.LOCKED,
            lockedUntil: { lt: new Date() },
          },
          data: { status: TripSeatStatus.AVAILABLE, lockedUntil: null },
        });

        const seats = await tx.tripSeat.findMany({
          where: {
            id: { in: uniqueSeatIds },
            tripId: dto.tripId,
          },
        });

        if (seats.length !== uniqueSeatIds.length) {
          throw new BadRequestException("Invalid seat selection for trip.");
        }

        const unavailable = seats.filter(
          (s) => s.status !== TripSeatStatus.AVAILABLE
        );
        if (unavailable.length > 0) {
          throw new ConflictException(
            `Seat(s) already unavailable: ${unavailable
              .map((u) => u.seatNumber)
              .join(", ")}`
          );
        }

        // Optimistic / conditional update count check
        const updated = await tx.tripSeat.updateMany({
          where: {
            id: { in: uniqueSeatIds },
            status: TripSeatStatus.AVAILABLE,
          },
          data: {
            status: TripSeatStatus.LOCKED,
            lockedUntil: expiresAt,
            version: { increment: 1 },
          },
        });

        if (updated.count !== uniqueSeatIds.length) {
          throw new ConflictException(
            "Seat state changed concurrently. Please choose other seats."
          );
        }

        // Backend-authoritative pricing in integer paise
        const baseFarePaise = seats.reduce((acc, s) => acc + s.farePaise, 0);
        const taxPaise = Math.round((baseFarePaise * trip.taxPercentBps) / 10000);
        let discountPaise = 0;

        if (dto.discountCode) {
          const discount = await tx.discount.findFirst({
            where: {
              code: dto.discountCode.toUpperCase(),
              isActive: true,
              validFrom: { lte: new Date() },
              validUntil: { gte: new Date() },
            },
          });
          if (discount && baseFarePaise >= discount.minFarePaise) {
            if (discount.percentBps) {
              discountPaise = Math.round(
                (baseFarePaise * discount.percentBps) / 10000
              );
              if (discount.maxDiscountPaise) {
                discountPaise = Math.min(discountPaise, discount.maxDiscountPaise);
              }
            } else if (discount.flatPaise) {
              discountPaise = discount.flatPaise;
            }
          }
        }

        const totalPayablePaise = Math.max(
          0,
          baseFarePaise + taxPaise - discountPaise
        );

        return tx.seatHold.create({
          data: {
            tripId: dto.tripId,
            userId: userId ?? null,
            holdToken,
            idempotencyKey,
            status: SeatHoldStatus.ACTIVE,
            baseFarePaise,
            taxPaise,
            discountPaise,
            convenienceFeePaise: 0,
            totalPayablePaise,
            expiresAt,
            items: {
              create: seats.map((s) => ({
                tripSeatId: s.id,
                farePaise: s.farePaise,
              })),
            },
          },
          include: { items: { include: { tripSeat: true } } },
        });
      });

      await this.redis.publishTripSeatsChanged(dto.tripId, {
        tripId: dto.tripId,
        seatIds: uniqueSeatIds,
        status: TripSeatStatus.LOCKED,
      });

      return this.formatHoldResponse(hold);
    } catch (err) {
      await this.redis.releaseSeatLocks(dto.tripId, uniqueSeatIds, holdToken);
      throw err;
    }
  }

  async getHold(holdId: string) {
    const hold = await this.prisma.seatHold.findUnique({
      where: { id: holdId },
      include: { items: { include: { tripSeat: true } } },
    });
    if (!hold) throw new NotFoundException("Seat hold not found.");

    if (hold.status === SeatHoldStatus.ACTIVE && hold.expiresAt < new Date()) {
      await this.expireHold(hold.id);
      const refreshed = await this.prisma.seatHold.findUnique({
        where: { id: holdId },
        include: { items: { include: { tripSeat: true } } },
      });
      return this.formatHoldResponse(refreshed!);
    }

    return this.formatHoldResponse(hold);
  }

  async releaseHold(holdId: string) {
    const hold = await this.prisma.seatHold.findUnique({
      where: { id: holdId },
      include: { items: true },
    });
    if (!hold) throw new NotFoundException("Seat hold not found.");

    const seatIds = hold.items.map((i) => i.tripSeatId);
    if (hold.status === SeatHoldStatus.ACTIVE) {
      await this.prisma.$transaction([
        this.prisma.seatHold.update({
          where: { id: hold.id },
          data: { status: SeatHoldStatus.RELEASED },
        }),
        this.prisma.tripSeat.updateMany({
          where: { id: { in: seatIds }, status: TripSeatStatus.LOCKED },
          data: { status: TripSeatStatus.AVAILABLE, lockedUntil: null },
        }),
      ]);
      await this.redis.releaseSeatLocks(hold.tripId, seatIds, hold.holdToken);
      await this.redis.publishTripSeatsChanged(hold.tripId, {
        tripId: hold.tripId,
        seatIds,
        status: TripSeatStatus.AVAILABLE,
      });
    }
    return { released: true };
  }

  async expireHold(holdId: string) {
    const hold = await this.prisma.seatHold.findUnique({
      where: { id: holdId },
      include: { items: true },
    });
    if (!hold || hold.status !== SeatHoldStatus.ACTIVE) return;

    const seatIds = hold.items.map((i) => i.tripSeatId);
    await this.prisma.$transaction([
      this.prisma.seatHold.update({
        where: { id: hold.id },
        data: { status: SeatHoldStatus.EXPIRED },
      }),
      this.prisma.tripSeat.updateMany({
        where: { id: { in: seatIds }, status: TripSeatStatus.LOCKED },
        data: { status: TripSeatStatus.AVAILABLE, lockedUntil: null },
      }),
    ]);
    await this.redis.releaseSeatLocks(hold.tripId, seatIds, hold.holdToken);
    await this.redis.publishTripSeatsChanged(hold.tripId, {
      tripId: hold.tripId,
      seatIds,
      status: TripSeatStatus.AVAILABLE,
    });
  }

  async releaseExpiredHoldsBatch(): Promise<number> {
    const expired = await this.prisma.seatHold.findMany({
      where: {
        status: SeatHoldStatus.ACTIVE,
        expiresAt: { lt: new Date() },
      },
      select: { id: true },
      take: 100,
    });
    for (const h of expired) {
      await this.expireHold(h.id);
    }
    return expired.length;
  }

  private formatHoldResponse(hold: {
    id: string;
    tripId: string;
    holdToken: string;
    expiresAt: Date;
    status: SeatHoldStatus;
    baseFarePaise: number;
    taxPaise: number;
    discountPaise: number;
    convenienceFeePaise: number;
    totalPayablePaise: number;
    items: Array<{ tripSeatId: string; tripSeat: { seatNumber: string } }>;
  }) {
    return {
      id: hold.id,
      tripId: hold.tripId,
      holdToken: hold.holdToken,
      expiresAt: hold.expiresAt.toISOString(),
      status: hold.status,
      seatIds: hold.items.map((i) => i.tripSeatId),
      seatNumbers: hold.items.map((i) => i.tripSeat.seatNumber),
      baseFarePaise: hold.baseFarePaise,
      taxPaise: hold.taxPaise,
      discountPaise: hold.discountPaise,
      convenienceFeePaise: hold.convenienceFeePaise,
      totalPayablePaise: hold.totalPayablePaise,
    };
  }
}
