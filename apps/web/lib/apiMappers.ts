import type {
  AmenityId,
  BoardingDroppingPoint,
  BookingRecord,
  BusCategory,
  BusSchedule,
  SeatDefinition,
  SeatLayoutType,
} from "@/types";
import type {
  BookingDto,
  TripSearchResultDto,
  TripSeatDto,
} from "@shiv-shakti/types";

function toHHmmIst(iso: string): string {
  const dt = new Date(iso);
  return dt.toLocaleTimeString("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function formatDuration(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h ${String(m).padStart(2, "0")}m`;
}

export function mapTripSeatsToDefinitions(seats: TripSeatDto[]): SeatDefinition[] {
  const hasUpper = seats.some((s) => s.deck === "UPPER");
  return seats.map((s) => ({
    id: s.id,
    number: s.seatNumber,
    deck: s.deck === "UPPER" ? "upper" : "lower",
    row: s.rowIndex,
    col: s.colIndex,
    kind: s.seatType === "SLEEPER" || hasUpper ? "sleeper" : "seater",
    isWindow: s.isWindow,
    fare: Math.round(s.farePaise / 100),
    status:
      s.status === "BOOKED" || s.status === "BLOCKED"
        ? "booked"
        : s.status === "LOCKED"
        ? "reserved"
        : "available",
  }));
}

export function mapTripToBusSchedule(
  trip: TripSearchResultDto,
  liveSeats: TripSeatDto[] = []
): BusSchedule {
  const hasSleeper = trip.busType.isSleeper;
  const maxCol = liveSeats.reduce((m, s) => Math.max(m, s.colIndex), 2);
  const layoutType: SeatLayoutType = hasSleeper
    ? "sleeper-2x1"
    : maxCol >= 3
    ? "2x2-seater"
    : "2x1-seater";

  const boardingPoints: BoardingDroppingPoint[] = trip.boardingPoints.map((bp) => ({
    id: bp.stop.id,
    name: bp.stop.name,
    landmark: bp.stop.landmark,
    address: bp.stop.address,
    time: toHHmmIst(bp.scheduledTime),
    type: "boarding",
  }));

  const droppingPoints: BoardingDroppingPoint[] = trip.droppingPoints.map((dp) => ({
    id: dp.stop.id,
    name: dp.stop.name,
    landmark: dp.stop.landmark,
    address: dp.stop.address,
    time: toHHmmIst(dp.scheduledTime),
    type: "dropping",
  }));

  const depTime = toHHmmIst(trip.departureAt);
  const arrTime = toHHmmIst(trip.arrivalAt);
  const depDateStr = new Date(trip.departureAt).toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  });
  const arrDateStr = new Date(trip.arrivalAt).toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  });

  // Fallback placeholder seat counts for search list before seats endpoint is fetched
  const seats: SeatDefinition[] =
    liveSeats.length > 0
      ? mapTripSeatsToDefinitions(liveSeats)
      : Array.from({ length: trip.totalSeatsCount }, (_, idx) => ({
          id: `placeholder-${idx}`,
          number: `S${idx + 1}`,
          deck: "lower",
          row: Math.floor(idx / 3),
          col: idx % 3,
          kind: hasSleeper ? "sleeper" : "seater",
          isWindow: idx % 3 !== 1,
          fare: Math.round(trip.baseFarePaise / 100),
          status: idx < trip.availableSeatsCount ? "available" : "booked",
        }));

  return {
    id: trip.id,
    busModelId: trip.busId,
    busName: trip.busName,
    category: (trip.busType.name as BusCategory) || "Volvo Multi-Axle AC Sleeper",
    isAC: trip.busType.isAc,
    isSleeper: trip.busType.isSleeper,
    layoutType,
    routeId: trip.tripCode,
    originId: trip.originCity.id,
    destinationId: trip.destinationCity.id,
    originName: trip.originCity.name,
    destinationName: trip.destinationCity.name,
    departureTime: depTime,
    arrivalTime: arrTime,
    arrivalNextDay: arrDateStr !== depDateStr,
    duration: formatDuration(trip.durationMinutes),
    durationMinutes: trip.durationMinutes,
    baseFare: Math.round(trip.baseFarePaise / 100),
    amenities: trip.amenities.map((a) => a.code as AmenityId),
    boardingPoints,
    droppingPoints,
    cancellationSummary: trip.cancellationPolicySummary,
    cancellationRules: [trip.cancellationPolicySummary],
    image: trip.imageUrl || "/images/fleet-volvo-sleeper.jpg",
    interiorImage: "/images/fleet-interior.jpg",
    seats,
    isLiveApi: true,
  };
}

export function mapApiBookingToRecord(b: BookingDto & Record<string, unknown>): BookingRecord {
  const trip = b.trip as
    | {
        bus?: { name?: string; busType?: { name?: string } };
        route?: {
          originCity?: { id?: string; name?: string };
          destinationCity?: { id?: string; name?: string };
        };
        departureAt?: string;
        arrivalAt?: string;
        durationMinutes?: number;
        journeyDateIst?: string;
      }
    | undefined;

  const boardingStop = b.boardingStop as
    | { id?: string; name?: string; landmark?: string; address?: string }
    | undefined;
  const droppingStop = b.droppingStop as
    | { id?: string; name?: string; landmark?: string; address?: string }
    | undefined;
  const bookingSeats = b.bookingSeats as Array<{ seatNumber: string }> | undefined;

  const depIso = b.departureAt || trip?.departureAt || b.createdAt;
  const arrIso = b.arrivalAt || trip?.arrivalAt || b.createdAt;

  return {
    pnr: b.pnr,
    createdAt: b.createdAt,
    scheduleId: b.tripId,
    busName: b.busName || trip?.bus?.name || "Shiv Shakti Coach",
    busCategory: ((b.busTypeName || trip?.bus?.busType?.name) as BusCategory) || "Volvo Multi-Axle AC Sleeper",
    originId: trip?.route?.originCity?.id || "delhi",
    originName: b.originCityName || trip?.route?.originCity?.name || "Origin",
    destinationId: trip?.route?.destinationCity?.id || "dharamshala",
    destinationName: b.destinationCityName || trip?.route?.destinationCity?.name || "Destination",
    journeyDate:
      trip?.journeyDateIst ||
      new Date(depIso).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }),
    departureTime: toHHmmIst(depIso),
    arrivalTime: toHHmmIst(arrIso),
    duration: formatDuration(b.durationMinutes || trip?.durationMinutes || 0),
    seatNumbers:
      b.seatNumbers ||
      bookingSeats?.map((s) => s.seatNumber) ||
      b.passengers?.map((p) => p.seatNumber) ||
      [],
    passengers: (b.passengers || []).map((p) => ({
      seatId: p.tripSeatId,
      seatNumber: p.seatNumber,
      seatFare: Math.round((b.baseFarePaise || 0) / Math.max(1, (b.passengers || []).length) / 100),
      fullName: p.fullName,
      age: p.age,
      gender:
        p.gender === "FEMALE"
          ? "Female"
          : p.gender === "OTHER"
          ? "Other"
          : "Male",
      mobile: p.mobile,
      email: p.email,
    })),
    boardingPoint: {
      id: boardingStop?.id || "bp",
      name: b.boardingPointName || boardingStop?.name || "Boarding Point",
      landmark: boardingStop?.landmark || "",
      address: boardingStop?.address || "",
      time: toHHmmIst(depIso),
      type: "boarding",
    },
    droppingPoint: {
      id: droppingStop?.id || "dp",
      name: b.droppingPointName || droppingStop?.name || "Dropping Point",
      landmark: droppingStop?.landmark || "",
      address: droppingStop?.address || "",
      time: toHHmmIst(arrIso),
      type: "dropping",
    },
    baseFare: Math.round((b.baseFarePaise || 0) / 100),
    taxes: Math.round((b.taxPaise || 0) / 100),
    totalFare: Math.round((b.totalFarePaise || 0) / 100),
    paymentMethod: "upi",
    paymentStatus: "Simulated Paid",
    bookingStatus:
      b.status === "CANCELLED"
        ? "Cancelled"
        : b.status === "COMPLETED"
        ? "Completed"
        : "Upcoming",
    refundStatus:
      b.refundStatus === "PROCESSED"
        ? "Simulated Refund Issued"
        : b.refundStatus === "REQUESTED" || b.refundStatus === "PROCESSING"
        ? "Simulated Processing"
        : "None",
    isDemo: true,
  };
}
