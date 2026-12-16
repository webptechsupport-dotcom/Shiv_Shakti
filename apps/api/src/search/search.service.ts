import { Injectable, NotFoundException } from "@nestjs/common";
import { TripSeatStatus, TripStatus } from "@prisma/client";
import { PrismaService } from "../database/prisma.service";

@Injectable()
export class SearchService {
  constructor(private readonly prisma: PrismaService) {}

  async listCities() {
    return this.prisma.city.findMany({
      where: { isActive: true },
      orderBy: [{ isHub: "desc" }, { name: "asc" }],
    });
  }

  async searchTrips(params: {
    from?: string;
    to?: string;
    date?: string;
    ac?: string;
    sleeper?: string;
    sort?: string;
  }) {
    const trips = await this.prisma.trip.findMany({
      where: {
        status: TripStatus.SCHEDULED,
        ...(params.date ? { journeyDateIst: params.date } : {}),
        route: {
          ...(params.from
            ? {
                originCity: {
                  OR: [{ id: params.from }, { code: params.from.toUpperCase() }, { name: { equals: params.from, mode: "insensitive" } }],
                },
              }
            : {}),
          ...(params.to
            ? {
                destinationCity: {
                  OR: [{ id: params.to }, { code: params.to.toUpperCase() }, { name: { equals: params.to, mode: "insensitive" } }],
                },
              }
            : {}),
        },
        bus: {
          isEnabled: true,
          ...(params.ac === "true"
            ? { busType: { isAc: true } }
            : params.ac === "false"
            ? { busType: { isAc: false } }
            : {}),
          ...(params.sleeper === "true"
            ? { busType: { isSleeper: true } }
            : params.sleeper === "false"
            ? { busType: { isSleeper: false } }
            : {}),
        },
      },
      include: {
        bus: {
          include: {
            busType: true,
            amenities: { include: { amenity: true } },
          },
        },
        route: {
          include: {
            originCity: true,
            destinationCity: true,
            routeStops: {
              include: { stop: true },
              orderBy: { sequenceOrder: "asc" },
            },
          },
        },
        tripSeats: {
          select: { id: true, status: true },
        },
      },
    });

    const mapped = trips.map((t) => {
      const availableSeatsCount = t.tripSeats.filter(
        (s) => s.status === TripSeatStatus.AVAILABLE
      ).length;

      const boardingPoints = t.route.routeStops
        .filter((rs) => rs.isBoarding)
        .map((rs) => ({
          stop: rs.stop,
          scheduledTime: new Date(
            t.departureAt.getTime() + rs.offsetMinutes * 60000
          ).toISOString(),
        }));

      const droppingPoints = t.route.routeStops
        .filter((rs) => rs.isDropping)
        .map((rs) => ({
          stop: rs.stop,
          scheduledTime: new Date(
            t.departureAt.getTime() + rs.offsetMinutes * 60000
          ).toISOString(),
        }));

      return {
        id: t.id,
        tripCode: t.tripCode,
        busId: t.busId,
        busName: t.bus.name,
        registrationNumber: t.bus.registrationNumber,
        busType: t.bus.busType,
        imageUrl: t.bus.imageUrl,
        originCity: t.route.originCity,
        destinationCity: t.route.destinationCity,
        departureAt: t.departureAt.toISOString(),
        arrivalAt: t.arrivalAt.toISOString(),
        durationMinutes: t.durationMinutes,
        baseFarePaise: t.baseFarePaise,
        taxPercentBps: t.taxPercentBps,
        availableSeatsCount,
        totalSeatsCount: t.tripSeats.length,
        amenities: t.bus.amenities.map((ba) => ba.amenity),
        boardingPoints,
        droppingPoints,
        cancellationPolicySummary:
          "Configurable operator cancellation policy applies.",
      };
    });

    mapped.sort((a, b) => {
      switch (params.sort) {
        case "highest-price":
          return b.baseFarePaise - a.baseFarePaise;
        case "earliest-departure":
          return new Date(a.departureAt).getTime() - new Date(b.departureAt).getTime();
        case "shortest-duration":
          return a.durationMinutes - b.durationMinutes;
        case "most-seats":
          return b.availableSeatsCount - a.availableSeatsCount;
        case "lowest-price":
        default:
          return a.baseFarePaise - b.baseFarePaise;
      }
    });

    return mapped;
  }

  async getTrip(tripId: string) {
    const results = await this.searchTrips({});
    const trip = results.find((t) => t.id === tripId);
    if (!trip) throw new NotFoundException("Trip not found.");
    return trip;
  }

  async getTripSeats(tripId: string) {
    const trip = await this.prisma.trip.findUnique({ where: { id: tripId } });
    if (!trip) throw new NotFoundException("Trip not found.");

    // Release any expired locks lazily for instant consistency
    await this.prisma.tripSeat.updateMany({
      where: {
        tripId,
        status: TripSeatStatus.LOCKED,
        lockedUntil: { lt: new Date() },
      },
      data: {
        status: TripSeatStatus.AVAILABLE,
        lockedUntil: null,
      },
    });

    return this.prisma.tripSeat.findMany({
      where: { tripId },
      orderBy: [{ deck: "asc" }, { rowIndex: "asc" }, { colIndex: "asc" }],
    });
  }
}
