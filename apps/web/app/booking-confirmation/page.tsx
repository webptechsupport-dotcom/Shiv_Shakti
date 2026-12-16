"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Download,
  Home,
  Printer,
  Ticket,
} from "lucide-react";
import { bookingService, downloadTicketPdf } from "@/services";
import { useBookingStore } from "@/store";
import { apiClient } from "@/lib/api";
import { mapApiBookingToRecord } from "@/lib/apiMappers";
import type { BookingRecord } from "@/types";
import { BookingProgress } from "@/components/layout/BookingProgress";
import { DigitalTicketCard } from "@/components/tickets/DigitalTicketCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

function BookingConfirmationInner() {
  const params = useSearchParams();
  const pnrParam = params.get("pnr");
  const { lastConfirmedBooking } = useBookingStore();
  const [booking, setBooking] = useState<BookingRecord | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      if (pnrParam) {
        try {
          const apiTicket = await apiClient.getTicketByPnr(pnrParam);
          if (active && apiTicket) {
            setBooking(
              mapApiBookingToRecord(
                apiTicket as unknown as Parameters<typeof mapApiBookingToRecord>[0]
              )
            );
            setLoaded(true);
            return;
          }
        } catch {
          // fallback to localStorage cache
        }
      }
      const found = pnrParam
        ? bookingService.getByPnr(pnrParam)
        : lastConfirmedBooking;
      if (active) {
        setBooking(found ?? lastConfirmedBooking ?? null);
        setLoaded(true);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [pnrParam, lastConfirmedBooking]);

  if (!loaded) {
    return (
      <div className="mx-auto max-w-4xl px-4 pt-28 pb-16">
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-canvas pt-24 pb-20">
        <div className="mx-auto max-w-3xl space-y-6 px-4 text-center">
          <BookingProgress currentStep={4} />
          <div className="rounded-2xl border border-slate-200 bg-white p-10 space-y-4">
            <h1 className="font-heading text-2xl font-extrabold text-navy">
              No Confirmed Demonstration Booking Found
            </h1>
            <p className="text-sm text-ink-muted">
              View your saved demonstration bookings or start a new route
              search.
            </p>
            <div className="flex justify-center gap-3">
              <Button asChild variant="outline">
                <Link href="/my-bookings">View My Bookings</Link>
              </Button>
              <Button asChild>
                <Link href="/search">Search Buses</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas pt-24 pb-20">
      <div className="mx-auto max-w-5xl space-y-8 px-4 sm:px-6 lg:px-8">
        <div className="no-print">
          <BookingProgress currentStep={4} />
        </div>

        {/* Success Header */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45 }}
          className="no-print flex flex-col items-center rounded-3xl border border-emerald-200 bg-emerald-50/70 p-7 text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.1 }}
            className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600 text-white shadow-md"
          >
            <CheckCircle2 className="h-9 w-9" />
          </motion.div>
          <h1 className="mt-4 font-heading text-2xl font-extrabold text-navy sm:text-3xl">
            Booking Confirmed (Demonstration)
          </h1>
          <p className="mt-1.5 max-w-lg text-sm text-ink-muted">
            Your demonstration PNR{" "}
            <strong className="text-navy">{booking.pnr}</strong> has been saved
            to your browser&apos;s local booking history.
          </p>

          {/* Action Buttons */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button
              type="button"
              onClick={() => downloadTicketPdf(booking)}
            >
              <Download className="h-4 w-4" />
              <span>Download Ticket as PDF</span>
            </Button>

            <Button
              type="button"
              variant="navy"
              onClick={() => window.print()}
            >
              <Printer className="h-4 w-4" />
              <span>Print Ticket</span>
            </Button>

            <Button asChild variant="outline">
              <Link href="/my-bookings">
                <Ticket className="h-4 w-4" />
                <span>View My Bookings</span>
              </Link>
            </Button>

            <Button asChild variant="ghost">
              <Link href="/">
                <Home className="h-4 w-4" />
                <span>Back to Home</span>
              </Link>
            </Button>
          </div>
        </motion.div>

        {/* Perforated Digital Ticket */}
        <DigitalTicketCard booking={booking} />
      </div>
    </div>
  );
}

export default function BookingConfirmationPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 pt-28 pb-16">
          <Skeleton className="h-96 w-full" />
        </div>
      }
    >
      <BookingConfirmationInner />
    </Suspense>
  );
}
