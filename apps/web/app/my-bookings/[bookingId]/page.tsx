"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import { bookingService, downloadTicketPdf } from "@/services";
import type { BookingRecord } from "@/types";
import { DigitalTicketCard } from "@/components/tickets/DigitalTicketCard";
import { Button } from "@/components/ui/button";

export default function BookingDetailByIdPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  const { bookingId } = use(params);
  const [booking, setBooking] = useState<BookingRecord | null>(null);

  useEffect(() => {
    setBooking(bookingService.getByPnr(bookingId) ?? null);
  }, [bookingId]);

  return (
    <div className="min-h-screen bg-canvas pt-24 pb-20">
      <div className="mx-auto max-w-5xl space-y-6 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/my-bookings"
            className="inline-flex items-center gap-2 text-sm font-bold text-navy hover:text-saffron"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to My Bookings</span>
          </Link>
          {booking && (
            <Button type="button" onClick={() => downloadTicketPdf(booking)}>
              <Download className="h-4 w-4" />
              <span>Download PDF Ticket</span>
            </Button>
          )}
        </div>

        {booking ? (
          <DigitalTicketCard booking={booking} />
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-3">
            <h1 className="font-heading text-xl font-extrabold text-navy">
              Booking Not Found ({bookingId})
            </h1>
            <Button asChild>
              <Link href="/my-bookings">View All Bookings</Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
