"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useBookingStore } from "@/store";
import { BookingProgress } from "@/components/layout/BookingProgress";
import { SeatBookingWorkspace } from "@/components/booking/SeatBookingWorkspace";
import { Button } from "@/components/ui/button";

export default function BookingPage() {
  const { schedule, journeyDate } = useBookingStore();

  return (
    <div className="min-h-screen bg-canvas pt-24 pb-20">
      <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
        <BookingProgress currentStep={1} />

        {!schedule ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-4">
            <h1 className="font-heading text-2xl font-extrabold text-navy">
              No Coach Selected Yet
            </h1>
            <p className="mx-auto max-w-md text-sm text-ink-muted">
              Start by searching your route and selecting a bus from the
              available schedules.
            </p>
            <Button asChild>
              <Link href="/search">
                <span>Browse Buses</span>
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
