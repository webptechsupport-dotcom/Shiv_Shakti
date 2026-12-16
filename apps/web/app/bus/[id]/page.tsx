import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, ShieldCheck } from "lucide-react";
import { AMENITIES_MAP } from "@/data";
import { busService } from "@/services";
import { mapTripToBusSchedule } from "@/lib/apiMappers";
import type { BusSchedule } from "@/types";
import type { ApiResponse, TripSearchResultDto, TripSeatDto } from "@shiv-shakti/types";
import { formatTime12h, getTodayISO } from "@/lib/utils";
import { BookingProgress } from "@/components/layout/BookingProgress";
import { SeatBookingWorkspace } from "@/components/booking/SeatBookingWorkspace";
import { AmenityIcon } from "@/components/ui/AmenityIcon";
import { Badge } from "@/components/ui/badge";

interface BusDetailPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ date?: string }>;
}

export default async function BusDetailPage({
  params,
  searchParams,
}: BusDetailPageProps) {
  const { id } = await params;
  const { date } = await searchParams;
  let bus: BusSchedule | undefined = busService.getScheduleById(id);

  if (!bus) {
    try {
      const apiBase =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";
      const [tripRes, seatsRes] = await Promise.all([
        fetch(`${apiBase}/trips/${id}`, { cache: "no-store" }),
        fetch(`${apiBase}/trips/${id}/seats`, { cache: "no-store" }),
      ]);
      if (tripRes.ok) {
        const tripJson = (await tripRes.json()) as ApiResponse<TripSearchResultDto>;
        const seatsJson = seatsRes.ok
          ? ((await seatsRes.json()) as ApiResponse<TripSeatDto[]>)
          : undefined;
        if (tripJson.success && tripJson.data) {
          bus = mapTripToBusSchedule(tripJson.data, seatsJson?.data || []);
        }
      }
    } catch {
      // ignore offline
    }
  }

  if (!bus) {
    notFound();
  }

  const journeyDate = date || getTodayISO();

  return (
    <div className="min-h-screen bg-canvas pt-24 pb-20">
      <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href={`/search?from=${bus.originId}&to=${bus.destinationId}&date=${journeyDate}`}
            className="inline-flex items-center gap-2 text-sm font-bold text-navy hover:text-saffron transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Search Results</span>
          </Link>
          <Badge variant="amber">Demonstration Booking Flow</Badge>
        </div>

        <BookingProgress currentStep={1} />

        {/* Bus Header Overview */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="relative h-56 lg:col-span-4 lg:h-auto">
              <img
                src={bus.image}
                alt={bus.busName}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="space-y-4 p-6 lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="default">{bus.category}</Badge>
                <Badge variant="saffron">
                  {bus.isAC ? "AC" : "Non-AC"} •{" "}
                  {bus.isSleeper ? "Sleeper" : "Seater"}
                </Badge>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <h1 className="font-heading text-2xl font-extrabold text-navy">
                  {bus.busName}
                </h1>
                <p className="flex items-center gap-1.5 text-sm font-semibold text-ink-muted tabular-nums">
                  <Clock className="h-4 w-4 text-saffron" />
                  {formatTime12h(bus.departureTime)} →{" "}
                  {formatTime12h(bus.arrivalTime)} ({bus.duration})
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {bus.amenities.map((aId) => {
                  const am = AMENITIES_MAP[aId];
                  if (!am) return null;
                  return (
                    <span
                      key={aId}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-ink"
                    >
                      <AmenityIcon id={aId} className="h-3.5 w-3.5 text-saffron" />
                      {am.label}
                    </span>
                  );
                })}
              </div>

              <div className="rounded-xl bg-slate-50 p-3 text-xs text-ink-muted">
                <p className="flex items-center gap-1.5 font-semibold text-navy">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  {bus.cancellationSummary}
                </p>
              </div>
            </div>
          </div>
        </div>

        <SeatBookingWorkspace schedule={bus} journeyDate={journeyDate} />
      </div>
    </div>
  );
}
