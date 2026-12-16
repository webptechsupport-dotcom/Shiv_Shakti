"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { AMENITIES_MAP } from "@/data";
import type { BusSchedule } from "@/types";
import { formatINR, formatTime12h } from "@/lib/utils";
import { AmenityIcon } from "@/components/ui/AmenityIcon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SeatBookingWorkspace } from "@/components/booking/SeatBookingWorkspace";

interface BusResultCardProps {
  bus: BusSchedule;
  journeyDate: string;
  isExpanded: boolean;
  onToggleExpand: () => void;
}

export function BusResultCard({
  bus,
  journeyDate,
  isExpanded,
  onToggleExpand,
}: BusResultCardProps) {
  const availableSeatsCount = bus.seats.filter(
    (s) => s.status === "available"
  ).length;

  return (
    <motion.article
      layout
      className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition-shadow hover:shadow-editorial"
    >
      <div className="p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          {/* Thumbnail & Bus Info */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center lg:col-span-5">
            <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl bg-navy sm:h-24 sm:w-36">
              <img
                src={bus.image}
                alt={bus.busName}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={bus.isAC ? "default" : "outline"}>
                  {bus.isAC ? "AC" : "Non-AC"}
                </Badge>
                <Badge variant="saffron">
                  {bus.isSleeper ? "Sleeper" : "Seater"}
                </Badge>
              </div>
              <h3 className="font-heading text-base font-extrabold text-navy sm:text-lg">
                {bus.busName}
              </h3>
              <p className="text-xs font-medium text-ink-muted">
                {bus.category}
              </p>
            </div>
          </div>

          {/* Schedule Timeline */}
          <div className="flex items-center justify-between gap-4 border-y border-slate-100 py-4 lg:col-span-4 lg:border-y-0 lg:py-0">
            <div>
              <p className="font-heading text-lg font-extrabold text-navy tabular-nums">
                {formatTime12h(bus.departureTime)}
              </p>
              <p className="text-xs font-medium text-ink-muted">
                {bus.originName}
              </p>
            </div>

            <div className="flex flex-1 flex-col items-center px-2">
              <span className="text-[11px] font-bold text-ink-muted tabular-nums">
                {bus.duration}
              </span>
              <div className="my-1.5 flex w-full items-center">
                <span className="h-2 w-2 rounded-full bg-saffron" />
                <div className="h-0.5 flex-1 border-b border-dashed border-slate-300" />
                <span className="h-2 w-2 rounded-full bg-navy" />
              </div>
              {bus.arrivalNextDay && (
                <span className="text-[10px] font-semibold text-saffron">
                  Next day
                </span>
              )}
            </div>

            <div className="text-right">
              <p className="font-heading text-lg font-extrabold text-navy tabular-nums">
                {formatTime12h(bus.arrivalTime)}
              </p>
              <p className="text-xs font-medium text-ink-muted">
                {bus.destinationName}
              </p>
            </div>
          </div>

          {/* Fare & View Seats CTA */}
          <div className="flex items-center justify-between gap-4 lg:col-span-3 lg:flex-col lg:items-end lg:justify-center">
            <div className="lg:text-right">
              <span className="block text-[11px] font-medium text-ink-muted">
                Demo Fare from
              </span>
              <span className="font-heading text-2xl font-extrabold text-navy tabular-nums">
                {formatINR(bus.baseFare)}
              </span>
              <span className="block text-xs font-semibold text-emerald-700 tabular-nums">
                {availableSeatsCount} Seats Available
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                onClick={onToggleExpand}
                variant={isExpanded ? "navy" : "default"}
              >
                <span>{isExpanded ? "Hide Seats" : "View Seats"}</span>
                {isExpanded ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Bottom Metadata Row */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-ink-muted">
          {/* Amenities Icons */}
          <div className="flex flex-wrap items-center gap-2">
            {bus.amenities.slice(0, 6).map((aId) => {
              const amenity = AMENITIES_MAP[aId];
              if (!amenity) return null;
              return (
                <span
                  key={aId}
                  title={amenity.label}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-600"
                >
                  <AmenityIcon id={aId} className="h-3.5 w-3.5 text-saffron" />
                  <span className="hidden sm:inline">{amenity.label}</span>
                </span>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-navy" />
              {bus.boardingPoints.length} Boarding • {bus.droppingPoints.length}{" "}
              Dropping
            </span>
            <span className="inline-flex items-center gap-1 text-slate-600">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              {bus.cancellationSummary}
            </span>
            <Link
              href={`/bus/${bus.id}?date=${journeyDate}`}
              className="inline-flex items-center gap-1 font-bold text-saffron hover:underline"
            >
              <span>Full Page</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>

      {/* Expandable Inline Seat Selection Panel */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-slate-200 bg-canvas p-5 sm:p-6"
          >
            <SeatBookingWorkspace schedule={bus} journeyDate={journeyDate} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}
