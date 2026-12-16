import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import {
  BookingStatus,
  BusOperationalStatus,
  RefundStatus,
  SeatDeck,
  SeatType,
  TripSeatStatus,
  TripStatus,
} from "@prisma/client";
import { PrismaService } from "../database/prisma.service";

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async logAudit(
    actorUserId: string,
    action: string,
    entityType: string,
    entityId: string,
    metadata?: unknown
  ) {
    await this.prisma.auditLog.create({
      data: {
        actorUserId,
        action,
        entityType,
        entityId,
        metadata: (metadata ?? {}) as object,
      },
    });
  }

  async getDashboardMetrics() {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [
      totalBookings,
      todaysBookings,
      upcomingJourneys,
      cancelledBookings,
      pendingRefunds,
      activeBuses,
      availableBuses,
      revenueAgg,
      allTripSeats,
      bookedTripSeats,
      recentBookings,
    ] = await Promise.all([
      this.prisma.booking.count(),
      this.prisma.booking.count({ where: { createdAt: { gte: startOfToday } } }),
      this.prisma.trip.count({
        where: { status: TripStatus.SCHEDULED, departureAt: { gte: new Date() } },
      }),
      this.prisma.booking.count({ where: { status: BookingStatus.CANCELLED } }),
      this.prisma.refund.count({
        where: { status: { in: [RefundStatus.REQUESTED, RefundStatus.PROCESSING] } },
      }),
      this.prisma.bus.count({ where: { isEnabled: true, deletedAt: null } }),
      this.prisma.bus.count({
        where: {
          isEnabled: true,
          status: BusOperationalStatus.ACTIVE,
          deletedAt: null,
        },
      }),
      this.prisma.booking.aggregate({
        where: { status: { in: [BookingStatus.CONFIRMED, BookingStatus.COMPLETED] } },
        _sum: { totalFarePaise: true },
      }),
      this.prisma.tripSeat.count(),
      this.prisma.tripSeat.count({ where: { status: TripSeatStatus.BOOKED } }),
      this.prisma.booking.findMany({
        take: 200,
        orderBy: { createdAt: "desc" },
        include: {
          trip: { include: { route: true } },
        },
      }),
    ]);

    const occupancyPercentage =
      allTripSeats > 0
        ? Math.round((bookedTripSeats / allTripSeats) * 1000) / 10
        : 0;

    // Group trends by date & popular routes from real DB records
    const trendMap = new Map<string, { bookings: number; revenuePaise: number }>();
    const routeMap = new Map<string, { bookings: number; revenuePaise: number }>();

    for (const b of recentBookings) {
      const day = b.createdAt.toISOString().slice(0, 10);
      const tCur = trendMap.get(day) || { bookings: 0, revenuePaise: 0 };
      tCur.bookings += 1;
      if (b.status === BookingStatus.CONFIRMED || b.status === BookingStatus.COMPLETED) {
        tCur.revenuePaise += b.totalFarePaise;
      }
      trendMap.set(day, tCur);

      const rName = b.trip.route.name;
      const rCur = routeMap.get(rName) || { bookings: 0, revenuePaise: 0 };
      rCur.bookings += 1;
      if (b.status === BookingStatus.CONFIRMED || b.status === BookingStatus.COMPLETED) {
        rCur.revenuePaise += b.totalFarePaise;
      }
      routeMap.set(rName, rCur);
    }

    return {
      totalBookings,
      todaysBookings,
      upcomingJourneys,
      totalRevenuePaise: revenueAgg._sum.totalFarePaise ?? 0,
      activeBuses,
      availableBuses,
      occupancyPercentage,
      cancelledBookings,
      pendingRefunds,
      bookingTrends: Array.from(trendMap.entries())
        .map(([date, val]) => ({ date, ...val }))
        .sort((a, b) => a.date.localeCompare(b.date)),
      popularRoutes: Array.from(routeMap.entries())
        .map(([routeName, val]) => ({ routeName, ...val }))
        .sort((a, b) => b.bookings - a.bookings)
        .slice(0, 6),
    };
  }

  // Buses
  listBuses() {
    return this.prisma.bus.findMany({
      where: { deletedAt: null },
      include: {
        busType: true,
        seatLayout: true,
        amenities: { include: { amenity: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async createBus(
    actorUserId: string,
    body: {
      name: string;
      registrationNumber: string;
      busTypeId: string;
      seatLayoutId: string;
      capacity: number;
      imageUrl?: string;
      amenityIds?: string[];
    }
  ) {
    const op = await this.prisma.operator.findFirst({ where: { isPrimary: true } });
    if (!op) throw new BadRequestException("Primary operator not configured.");

    const created = await this.prisma.bus.create({
      data: {
        operatorId: op.id,
        name: body.name,
        registrationNumber: body.registrationNumber.toUpperCase(),
        busTypeId: body.busTypeId,
        seatLayoutId: body.seatLayoutId,
        capacity: body.capacity,
        imageUrl: body.imageUrl,
        amenities: body.amenityIds?.length
          ? { create: body.amenityIds.map((amenityId) => ({ amenityId })) }
          : undefined,
      },
      include: { busType: true, seatLayout: true },
    });
    await this.logAudit(actorUserId, "CREATE_BUS", "Bus", created.id, {
      registrationNumber: created.registrationNumber,
    });
    return created;
  }

  async updateBus(
    actorUserId: string,
    id: string,
    body: {
      name?: string;
      status?: BusOperationalStatus;
      isEnabled?: boolean;
      seatLayoutId?: string;
      imageUrl?: string;
    }
  ) {
    const updated = await this.prisma.bus.update({
      where: { id },
      data: body,
      include: { busType: true, seatLayout: true },
    });
    await this.logAudit(actorUserId, "UPDATE_BUS", "Bus", id, body);
    return updated;
  }

  // Seat Layouts (preserves existing trip_seats inventory because trips snapshot seats at creation)
  listSeatLayouts() {
    return this.prisma.seatLayout.findMany({
      include: { seats: { orderBy: [{ deck: "asc" }, { rowIndex: "asc" }, { colIndex: "asc" }] } },
      orderBy: { createdAt: "desc" },
    });
  }

  async createSeatLayout(
    actorUserId: string,
    body: {
      name: string;
      layoutType: string;
      rowsLower: number;
      colsLower: number;
      rowsUpper: number;
      colsUpper: number;
      aisleAfterCol: number;
      seats: Array<{
        seatNumber: string;
        deck: "LOWER" | "UPPER";
        rowIndex: number;
        colIndex: number;
        seatType: "SEATER" | "SEMI_SLEEPER" | "SLEEPER";
        isWindow: boolean;
        isLadiesOnly: boolean;
        priceMultiplierBps: number;
      }>;
    }
  ) {
    const nums = body.seats.map((s) => s.seatNumber.toUpperCase());
    if (new Set(nums).size !== nums.length) {
      throw new BadRequestException("Duplicate seat numbers are not allowed.");
    }

    const layout = await this.prisma.seatLayout.create({
      data: {
        name: body.name,
        layoutType: body.layoutType,
        totalSeats: body.seats.length,
        rowsLower: body.rowsLower,
        colsLower: body.colsLower,
        rowsUpper: body.rowsUpper,
        colsUpper: body.colsUpper,
        aisleAfterCol: body.aisleAfterCol,
        seats: {
          create: body.seats.map((s) => ({
            seatNumber: s.seatNumber.toUpperCase(),
            deck: s.deck as SeatDeck,
            rowIndex: s.rowIndex,
            colIndex: s.colIndex,
            seatType: s.seatType as SeatType,
            isWindow: s.isWindow,
            isLadiesOnly: s.isLadiesOnly,
            priceMultiplierBps: s.priceMultiplierBps,
          })),
        },
      },
      include: { seats: true },
    });

    await this.logAudit(actorUserId, "CREATE_SEAT_LAYOUT", "SeatLayout", layout.id, {
      name: layout.name,
      totalSeats: layout.totalSeats,
    });
    return layout;
  }

  // Routes
  listRoutes() {
    return this.prisma.route.findMany({
      where: { deletedAt: null },
      include: {
        originCity: true,
        destinationCity: true,
        routeStops: { include: { stop: true }, orderBy: { sequenceOrder: "asc" } },
      },
    });
  }

  async createRoute(
    actorUserId: string,
    body: {
      name: string;
      originCityId: string;
      destinationCityId: string;
      distanceKm: number;
      estimatedMinutes: number;
    }
  ) {
    const op = await this.prisma.operator.findFirst({ where: { isPrimary: true } });
    if (!op) throw new BadRequestException("Operator missing.");

    const route = await this.prisma.route.create({
      data: {
        operatorId: op.id,
        ...body,
      },
    });
    await this.logAudit(actorUserId, "CREATE_ROUTE", "Route", route.id, body);
    return route;
  }

  // Schedules & Trip Materialization with Conflict Prevention
  listSchedules() {
    return this.prisma.schedule.findMany({
      where: { deletedAt: null },
      include: { route: true, bus: true },
    });
  }

  async createSchedule(
    actorUserId: string,
    body: {
      routeId: string;
      busId: string;
      departureTimeIst: string;
      durationMinutes: number;
      baseFarePaise: number;
      daysOfWeek: number[];
      journeyDatesToMaterialize?: string[];
    }
  ) {
    const op = await this.prisma.operator.findFirst({ where: { isPrimary: true } });
    const bus = await this.prisma.bus.findUnique({
      where: { id: body.busId },
      include: { seatLayout: { include: { seats: true } } },
    });
    if (!op || !bus) throw new NotFoundException("Operator or Bus not found.");

    // Prevent conflicting bus schedule on overlapping days & same departure time
    const existing = await this.prisma.schedule.findFirst({
      where: {
        busId: body.busId,
        departureTimeIst: body.departureTimeIst,
        isActive: true,
        deletedAt: null,
      },
    });
    if (existing) {
      throw new ConflictException(
        "Bus already has an active schedule at this departure time."
      );
    }

    const schedule = await this.prisma.schedule.create({
      data: {
        operatorId: op.id,
        routeId: body.routeId,
        busId: body.busId,
        departureTimeIst: body.departureTimeIst,
        durationMinutes: body.durationMinutes,
        baseFarePaise: body.baseFarePaise,
        daysOfWeek: body.daysOfWeek,
        isOvernight: Number(body.departureTimeIst.split(":")[0]) >= 18,
      },
    });

    // Materialize initial trips if requested
    if (body.journeyDatesToMaterialize?.length) {
      for (const dateIst of body.journeyDatesToMaterialize) {
        const depAt = new Date(`${dateIst}T${body.departureTimeIst}:00+05:30`);
        const arrAt = new Date(depAt.getTime() + body.durationMinutes * 60000);
        const tripCode = `SST-${schedule.id.slice(-4).toUpperCase()}-${dateIst}`;
        await this.prisma.trip.create({
          data: {
            operatorId: op.id,
            scheduleId: schedule.id,
            routeId: body.routeId,
            busId: body.busId,
            tripCode,
            journeyDateIst: dateIst,
            departureAt: depAt,
            arrivalAt: arrAt,
            durationMinutes: body.durationMinutes,
            baseFarePaise: body.baseFarePaise,
            tripSeats: {
              create: bus.seatLayout.seats.map((s) => ({
                seatNumber: s.seatNumber,
                deck: s.deck,
                rowIndex: s.rowIndex,
                colIndex: s.colIndex,
                seatType: s.seatType,
                isWindow: s.isWindow,
                isLadiesOnly: s.isLadiesOnly,
                farePaise: Math.round(
                  (body.baseFarePaise * s.priceMultiplierBps) / 10000
                ),
                status: TripSeatStatus.AVAILABLE,
              })),
            },
          },
        });
      }
    }

    await this.logAudit(actorUserId, "CREATE_SCHEDULE", "Schedule", schedule.id, body);
    return schedule;
  }

  // Bookings & Manifest
  listBookings(page = 1, limit = 25, pnr?: string) {
    return this.prisma.booking.findMany({
      where: pnr ? { pnr: { contains: pnr, mode: "insensitive" } } : undefined,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        trip: { include: { route: true, bus: true } },
        passengers: true,
        refunds: true,
      },
    });
  }

  async processRefund(actorUserId: string, refundId: string) {
    const refund = await this.prisma.refund.findUnique({ where: { id: refundId } });
    if (!refund) throw new NotFoundException("Refund not found.");

    const updated = await this.prisma.$transaction([
      this.prisma.refund.update({
        where: { id: refundId },
        data: { status: RefundStatus.PROCESSED, processedAt: new Date() },
      }),
      this.prisma.booking.update({
        where: { id: refund.bookingId },
        data: { refundStatus: RefundStatus.PROCESSED },
      }),
    ]);

    await this.logAudit(actorUserId, "PROCESS_REFUND", "Refund", refundId, {
      amountPaise: refund.amountPaise,
    });
    return updated[0];
  }

  async generateBookingsCsvReport(): Promise<string> {
    const rows = await this.prisma.booking.findMany({
      orderBy: { createdAt: "desc" },
      take: 1000,
      include: {
        trip: { include: { route: true, bus: true } },
        bookingSeats: true,
      },
    });

    const header = [
      "PNR",
      "Route",
      "Bus",
      "JourneyDate",
      "Seats",
      "TotalINR",
      "Status",
      "PaymentStatus",
      "RefundStatus",
      "CreatedAt",
    ].join(",");

    const lines = rows.map((b) =>
      [
        b.pnr,
        `"${b.trip.route.name}"`,
        `"${b.trip.bus.name}"`,
        b.trip.journeyDateIst,
        `"${b.bookingSeats.map((s) => s.seatNumber).join(" ")}"`,
        (b.totalFarePaise / 100).toFixed(2),
        b.status,
        b.paymentStatus,
        b.refundStatus,
        b.createdAt.toISOString(),
      ].join(",")
    );

    return [header, ...lines].join("\n");
  }

  listAuditLogs() {
    return this.prisma.auditLog.findMany({
      take: 100,
      orderBy: { createdAt: "desc" },
      include: { actor: { select: { email: true, fullName: true } } },
    });
  }
}
