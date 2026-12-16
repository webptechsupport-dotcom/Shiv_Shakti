"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowRight, Timer } from "lucide-react";
import { useBookingStore } from "@/store";
import { BookingProgress } from "@/components/layout/BookingProgress";
import { SeatBookingWorkspace } from "@/components/booking/SeatBookingWorkspace";
import { Button } from "@/components/ui/button";

export default function BookingHoldPage({
  params,
}: {
  params: Promise<{ holdId: string }>;
}) {
  const { holdId } = use(params);
  const { schedule, journeyDate } = useBookingStore();

  return (
    <div className="min-h-screen bg-canvas pt-24 pb-20">
      <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
            <Timer className="h-3.5 w-3.5" />
            Hold Reference: {holdId}
          </span>
        </div>

        <BookingProgress currentStep={1} />

        {!schedule ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-4">
            <h1 className="font-heading text-2xl font-extrabold text-navy">
              Seat Hold Session Not Found
            </h1>
            <p className="text-sm text-ink-muted">
              Select a trip from search to start or resume a seat reservation.
            </p>
            <Button asChild>
              <Link href="/search">
                <span>Search Buses</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        ) : (
          <SeatBookingWorkspace schedule={schedule} journeyDate={journeyDate} />
        )}
      </div>
    </div>
  );
}
