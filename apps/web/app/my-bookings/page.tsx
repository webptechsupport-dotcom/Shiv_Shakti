"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Download,
  Eye,
  Ticket,
  XCircle,
} from "lucide-react";
import { bookingService, downloadTicketPdf } from "@/services";
import type { BookingRecord, BookingStatus } from "@/types";
import { cn, formatDisplayDate, formatINR, formatTime12h } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const TABS: BookingStatus[] = ["Upcoming", "Completed", "Cancelled"];

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [activeTab, setActiveTab] = useState<BookingStatus>("Upcoming");
  const [detailBooking, setDetailBooking] = useState<BookingRecord | null>(
    null
  );
  const [cancelTarget, setCancelTarget] = useState<BookingRecord | null>(null);

  useEffect(() => {
    setBookings(bookingService.getAll());
  }, []);

  const filtered = bookings.filter((b) => b.bookingStatus === activeTab);

  const handleConfirmCancel = () => {
    if (!cancelTarget) return;
    const updated = bookingService.cancelBooking(cancelTarget.pnr);
    setBookings(updated);
    setCancelTarget(null);
    setActiveTab("Cancelled");
  };

  return (
    <div className="min-h-screen bg-canvas pt-24 pb-20">
      <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 rounded-3xl bg-navy p-7 text-white sm:flex-row sm:items-center sm:p-9">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-saffron-light">
              Local Storage History (POC)
            </span>
            <h1 className="mt-1 font-heading text-3xl font-extrabold">
              My Bookings
            </h1>
            <p className="mt-1.5 text-xs text-slate-300 sm:text-sm">
              Manage demonstration trips, download PDF boarding passes, or
              simulate cancellations. Data persists in your browser.
            </p>
          </div>
          <Button asChild>
            <Link href="/search">
              <span>Book New Journey</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        {/* Status Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-4">
          {TABS.map((tab) => {
            const count = bookings.filter((b) => b.bookingStatus === tab).length;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors",
                  activeTab === tab
                    ? "bg-navy text-white shadow-sm"
                    : "border border-slate-200 bg-white text-slate-600 hover:text-navy"
                )}
              >
                <span>{tab}</span>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-xs tabular-nums",
                    activeTab === tab
                      ? "bg-saffron text-white"
                      : "bg-slate-100 text-ink"
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Booking Cards */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center space-y-4">
            <Ticket className="mx-auto h-10 w-10 text-slate-300" />
            <h2 className="font-heading text-xl font-extrabold text-navy">
              No {activeTab} Bookings
            </h2>
            <p className="mx-auto max-w-md text-sm text-ink-muted">
              There are currently no demonstration trips in the {activeTab}{" "}
              category.
            </p>
            <Button asChild>
              <Link href="/search">Explore Routes</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((booking) => (
              <div
                key={booking.pnr}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-editorial sm:p-6"
              >
                <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-navy/5 px-2.5 py-1 text-xs font-extrabold text-navy tabular-nums">
                        {booking.pnr}
                      </span>
                      <Badge
                        variant={
                          booking.bookingStatus === "Cancelled"
                            ? "destructive"
                            : booking.bookingStatus === "Completed"
                            ? "outline"
                            : "success"
                        }
                      >
                        {booking.bookingStatus}
                      </Badge>
                      {booking.refundStatus !== "None" && (
                        <Badge variant="amber">{booking.refundStatus}</Badge>
                      )}
                    </div>

                    <h2 className="font-heading text-xl font-extrabold text-navy">
                      {booking.originName} → {booking.destinationName}
                    </h2>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
                      <span className="inline-flex items-center gap-1 font-semibold text-ink">
                        <Calendar className="h-3.5 w-3.5 text-saffron" />
                        {formatDisplayDate(booking.journeyDate)} •{" "}
                        {formatTime12h(booking.departureTime)}
                      </span>
                      <span>{booking.busName}</span>
                      <span>
                        Seats:{" "}
                        <strong className="text-saffron">
                          {booking.seatNumbers.join(", ")}
                        </strong>
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between gap-4 border-t border-slate-100 pt-4 lg:items-end lg:border-t-0 lg:pt-0">
                    <div className="lg:text-right">
                      <span className="block text-[11px] font-medium text-ink-muted">
                        Total Amount (Demo)
                      </span>
                      <span className="font-heading text-2xl font-extrabold text-navy tabular-nums">
                        {formatINR(booking.totalFare)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setDetailBooking(booking)}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>View Details</span>
                      </Button>

                      <Button
                        type="button"
                        variant="navy"
                        size="sm"
                        onClick={() => downloadTicketPdf(booking)}
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Download Ticket</span>
                      </Button>

                      {booking.bookingStatus === "Upcoming" && (
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => setCancelTarget(booking)}
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          <span>Cancel</span>
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Details Modal */}
      <Dialog
        open={Boolean(detailBooking)}
        onOpenChange={(open) => !open && setDetailBooking(null)}
      >
        <DialogContent className="max-w-xl">
          {detailBooking && (
            <>
              <DialogHeader>
                <DialogTitle>
                  Booking Details — {detailBooking.pnr}
                </DialogTitle>
                <DialogDescription>
                  Demonstration trip summary stored in browser local storage.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 text-xs sm:text-sm">
                <div className="rounded-xl bg-slate-50 p-4 space-y-1.5">
                  <p className="font-heading text-base font-extrabold text-navy">
                    {detailBooking.originName} → {detailBooking.destinationName}
                  </p>
                  <p className="text-ink-muted">
                    {formatDisplayDate(detailBooking.journeyDate)} •{" "}
                    {formatTime12h(detailBooking.departureTime)} →{" "}
                    {formatTime12h(detailBooking.arrivalTime)}
                  </p>
                  <p className="font-medium text-ink">{detailBooking.busName}</p>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl border border-slate-200 p-3">
                    <span className="font-bold text-saffron block">Boarding</span>
                    <span className="font-semibold text-ink">
                      {detailBooking.boardingPoint.name}
                    </span>
                  </div>
                  <div className="rounded-xl border border-slate-200 p-3">
                    <span className="font-bold text-navy block">Dropping</span>
                    <span className="font-semibold text-ink">
                      {detailBooking.droppingPoint.name}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                    Passengers
                  </span>
                  {detailBooking.passengers.map((p) => (
                    <div
                      key={p.seatId}
                      className="flex justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"
                    >
                      <span className="font-semibold text-ink">
                        {p.fullName} ({p.age}, {p.gender})
                      </span>
                      <span className="font-bold text-saffron">
                        Seat {p.seatNumber}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between border-t border-slate-100 pt-3">
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/ticket/${detailBooking.pnr}`}>
                      Open Full Ticket
                    </Link>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => downloadTicketPdf(detailBooking)}
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download PDF</span>
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Cancel Confirmation Modal */}
      <Dialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => !open && setCancelTarget(null)}
      >
        <DialogContent>
          {cancelTarget && (
            <>
              <DialogHeader>
                <DialogTitle>Cancel Demonstration Booking?</DialogTitle>
                <DialogDescription>
                  Confirm simulated cancellation for PNR{" "}
                  <strong>{cancelTarget.pnr}</strong> (
                  {cancelTarget.originName} → {cancelTarget.destinationName}).
                </DialogDescription>
              </DialogHeader>
              <div className="rounded-xl bg-amber-50 p-3.5 text-xs text-amber-900">
                This updates the local demonstration booking status to{" "}
                <strong>Cancelled</strong> and sets refund status to{" "}
                <strong>Simulated Refund Issued</strong>. No real money or
                ticket is affected.
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCancelTarget(null)}
                >
                  Keep Booking
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  onClick={handleConfirmCancel}
                >
                  Confirm Cancellation
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
