"use client";

import { useMemo } from "react";
import { AlertTriangle, Bus, Calendar, MapPin, User } from "lucide-react";
import type { BookingRecord } from "@/types";
import { formatDisplayDate, formatINR, formatTime12h } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface DigitalTicketCardProps {
  booking: BookingRecord;
}

function DemoQrCode({ seed }: { seed: string }) {
  // Deterministic 9x9 matrix QR-like visual for demonstration purposes
  const cells = useMemo(() => {
    const grid: boolean[] = [];
    let hash = 7;
    for (let i = 0; i < seed.length; i++) {
      hash = (hash * 31 + seed.charCodeAt(i)) % 99991;
    }
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const isCorner =
          (r < 3 && c < 3) || (r < 3 && c > 5) || (r > 5 && c < 3);
        if (isCorner) {
          const border =
            r === 0 ||
            r === 2 ||
            r === 6 ||
            r === 8 ||
            c === 0 ||
            c === 2 ||
            c === 6 ||
            c === 8;
          const center = (r === 1 || r === 7) && (c === 1 || c === 7);
          grid.push(border || center);
        } else {
          const val = (hash + r * 17 + c * 29 + r * c) % 3;
          grid.push(val !== 0);
        }
      }
    }
    return grid;
  }, [seed]);

  return (
    <div className="inline-flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-3">
      <svg
        viewBox="0 0 90 90"
        className="h-24 w-24 text-navy"
        aria-label={`Demonstration QR code for ${seed}`}
      >
        {cells.map((filled, idx) => {
          if (!filled) return null;
          const r = Math.floor(idx / 9);
          const c = idx % 9;
          return (
            <rect
              key={idx}
              x={c * 10 + 1}
              y={r * 10 + 1}
              width="8"
              height="8"
              rx="1.5"
              fill="currentColor"
            />
          );
        })}
      </svg>
      <span className="mt-1.5 text-[10px] font-bold uppercase tracking-wider text-ink-muted">
        Demo QR
      </span>
    </div>
  );
}

export function DigitalTicketCard({ booking }: DigitalTicketCardProps) {
  return (
    <article className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-floating">
      {/* Top Brand Header */}
      <div className="bg-navy px-6 py-6 text-white sm:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-saffron-light">
              Every Journey Begins With Trust
            </p>
            <h2 className="mt-1 font-heading text-2xl font-extrabold tracking-tight">
              SHIV SHAKTI <span className="text-saffron">TRAVELS</span>
            </h2>
          </div>

          <div className="sm:text-right">
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Demonstration PNR
            </span>
            <span className="font-heading text-xl font-extrabold tracking-wider text-white tabular-nums">
              {booking.pnr}
            </span>
          </div>
        </div>
      </div>

      {/* Demo Warning Strip */}
      <div className="flex items-center justify-center gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-xs font-bold text-amber-950">
        <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" />
        <span>
          DEMONSTRATION TICKET — NOT VALID FOR ACTUAL TRAVEL OR COMMERCIAL
          BOARDING
        </span>
      </div>

      {/* Upper Ticket Body */}
      <div className="p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-center">
          <div className="space-y-4 md:col-span-9">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="saffron">{booking.busCategory}</Badge>
              <Badge
                variant={
                  booking.bookingStatus === "Cancelled"
                    ? "destructive"
                    : "success"
                }
              >
                {booking.bookingStatus}
              </Badge>
              <Badge variant="outline">{booking.paymentStatus}</Badge>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:items-center">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  From
                </p>
                <p className="font-heading text-2xl font-extrabold text-navy">
                  {booking.originName}
                </p>
                <p className="text-sm font-bold text-saffron tabular-nums">
                  {formatTime12h(booking.departureTime)}
                </p>
              </div>

              <div className="flex flex-col items-start sm:items-center">
                <span className="text-xs font-bold text-ink-muted tabular-nums">
                  {booking.duration}
                </span>
                <div className="my-1.5 flex w-full max-w-[140px] items-center">
                  <span className="h-2 w-2 rounded-full bg-saffron" />
                  <div className="h-0.5 flex-1 border-b-2 border-dashed border-slate-300" />
                  <Bus className="mx-1 h-4 w-4 text-navy" />
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-ink">
                  <Calendar className="h-3.5 w-3.5 text-saffron" />
                  {formatDisplayDate(booking.journeyDate)}
                </span>
              </div>

              <div className="sm:text-right">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  To
                </p>
                <p className="font-heading text-2xl font-extrabold text-navy">
                  {booking.destinationName}
                </p>
                <p className="text-sm font-bold text-saffron tabular-nums">
                  {formatTime12h(booking.arrivalTime)}
                </p>
              </div>
            </div>

            <p className="text-sm font-semibold text-ink">
              Coach: <span className="text-navy">{booking.busName}</span> •
              Seats:{" "}
              <span className="font-bold text-saffron">
                {booking.seatNumbers.join(", ")}
              </span>
            </p>
          </div>

          <div className="flex md:col-span-3 md:justify-end">
            <DemoQrCode seed={booking.pnr} />
          </div>
        </div>
      </div>

      {/* Perforated Ticket Divider */}
      <div className="relative flex items-center">
        <div className="h-7 w-3.5 rounded-r-full border border-l-0 border-slate-200 bg-canvas" />
        <div className="flex-1 border-b-2 border-dashed border-slate-300" />
        <div className="h-7 w-3.5 rounded-l-full border border-r-0 border-slate-200 bg-canvas" />
      </div>

      {/* Lower Ticket Stub */}
      <div className="p-6 sm:p-8 space-y-6 bg-slate-50/50">
        {/* Boarding & Dropping */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <span className="text-[10px] font-bold uppercase tracking-wider text-saffron">
              Boarding Point
            </span>
            <p className="mt-1 font-heading text-sm font-extrabold text-navy">
              {booking.boardingPoint.name} (
              {formatTime12h(booking.boardingPoint.time)})
            </p>
            <p className="mt-1 flex items-start gap-1 text-xs text-ink-muted">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-saffron" />
              <span>
                {booking.boardingPoint.landmark} — {booking.boardingPoint.address}
              </span>
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <span className="text-[10px] font-bold uppercase tracking-wider text-navy">
              Dropping Point
            </span>
            <p className="mt-1 font-heading text-sm font-extrabold text-navy">
              {booking.droppingPoint.name} (
              {formatTime12h(booking.droppingPoint.time)})
            </p>
            <p className="mt-1 flex items-start gap-1 text-xs text-ink-muted">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-navy" />
              <span>
                {booking.droppingPoint.landmark} — {booking.droppingPoint.address}
              </span>
            </p>
          </div>
        </div>

        {/* Passengers */}
        <div className="space-y-3">
          <h3 className="flex items-center gap-2 font-heading text-sm font-extrabold uppercase tracking-wider text-navy">
            <User className="h-4 w-4 text-saffron" />
            Passenger List
          </h3>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-4 py-3">Seat</th>
                  <th className="px-4 py-3">Passenger Name</th>
                  <th className="px-4 py-3">Age / Gender</th>
                  <th className="px-4 py-3">Contact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {booking.passengers.map((p) => (
                  <tr key={p.seatId}>
                    <td className="px-4 py-3 font-bold text-saffron">
                      {p.seatNumber}
                    </td>
                    <td className="px-4 py-3 font-semibold text-ink">
                      {p.fullName}
                    </td>
                    <td className="px-4 py-3 text-ink-muted">
                      {p.age} yrs • {p.gender}
                    </td>
                    <td className="px-4 py-3 text-ink-muted">{p.mobile}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Fare Total */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm">
          <div className="text-xs text-ink-muted">
            Base Fare: <strong className="text-ink">{formatINR(booking.baseFare)}</strong>{" "}
            • Demo Taxes: <strong className="text-ink">{formatINR(booking.taxes)}</strong>
          </div>
          <div className="font-heading text-lg font-extrabold text-navy tabular-nums">
            Total Paid (Demo):{" "}
            <span className="text-saffron">{formatINR(booking.totalFare)}</span>
          </div>
        </div>
      </div>
    </article>
  );
}
