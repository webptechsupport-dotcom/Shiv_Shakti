"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Download, Printer } from "lucide-react";
import { bookingService, downloadTicketPdf } from "@/services";
import type { BookingRecord } from "@/types";
import { DigitalTicketCard } from "@/components/tickets/DigitalTicketCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function TicketByPnrPage({
  params,
}: {
  params: Promise<{ pnr: string }>;
}) {
  const { pnr } = use(params);
  const [booking, setBooking] = useState<BookingRecord | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setBooking(bookingService.getByPnr(pnr) ?? null);
    setLoaded(true);
  }, [pnr]);

  if (!loaded) {
    return (
      <div className="mx-auto max-w-5xl px-4 pt-28 pb-16">
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas pt-24 pb-20">
      <div className="mx-auto max-w-5xl space-y-6 px-4 sm:px-6 lg:px-8">
        <div className="no-print flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/my-bookings"
            className="inline-flex items-center gap-2 text-sm font-bold text-navy hover:text-saffron transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to My Bookings</span>
          </Link>

          {booking && (
            <div className="flex items-center gap-3">
              <Button
                type="button"
                onClick={() => downloadTicketPdf(booking)}
              >
                <Download className="h-4 w-4" />
                <span>Download PDF</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => window.print()}
              >
                <Printer className="h-4 w-4" />
                <span>Print</span>
              </Button>
            </div>
          )}
        </div>

        {booking ? (
          <DigitalTicketCard booking={booking} />
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-4">
            <h1 className="font-heading text-2xl font-extrabold text-navy">
              Ticket Not Found ({pnr})
            </h1>
            <p className="text-sm text-ink-muted">
              No demonstration booking with this PNR exists in your browser
              local storage.
            </p>
            <Button asChild>
              <Link href="/my-bookings">Go to My Bookings</Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
