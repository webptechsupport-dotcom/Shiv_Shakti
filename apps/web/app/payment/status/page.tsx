"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, CheckCircle2, RefreshCw } from "lucide-react";
import { BookingProgress } from "@/components/layout/BookingProgress";
import { Button } from "@/components/ui/button";

function PaymentStatusInner() {
  const params = useSearchParams();
  const status = params.get("status") || "pending";
  const pnr = params.get("pnr");

  const isSuccess = status === "captured" || status === "success";
  const isFailed = status === "failed";

  return (
    <div className="min-h-screen bg-canvas pt-24 pb-20">
      <div className="mx-auto max-w-3xl space-y-6 px-4 sm:px-6 lg:px-8">
        <BookingProgress currentStep={isSuccess ? 4 : 3} />

        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm space-y-5">
          {isSuccess ? (
            <>
              <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
              <h1 className="font-heading text-2xl font-extrabold text-navy">
                Payment Verified
              </h1>
              <p className="text-sm text-ink-muted">
                Your booking has been confirmed cleanly.
              </p>
              <Button asChild>
                <Link href={pnr ? `/booking/confirmation?pnr=${pnr}` : "/booking/confirmation"}>
                  View Confirmation &amp; Ticket
                </Link>
              </Button>
            </>
          ) : isFailed ? (
            <>
              <AlertTriangle className="mx-auto h-14 w-14 text-red-600" />
              <h1 className="font-heading text-2xl font-extrabold text-navy">
                Payment Could Not Be Completed
              </h1>
              <p className="text-sm text-ink-muted">
                No charges were captured. You can retry payment safely.
              </p>
              <Button asChild>
                <Link href="/payment">
                  <RefreshCw className="h-4 w-4" />
                  <span>Retry Payment</span>
                </Link>
              </Button>
            </>
          ) : (
            <>
              <RefreshCw className="mx-auto h-12 w-12 animate-spin text-saffron" />
              <h1 className="font-heading text-2xl font-extrabold text-navy">
                Awaiting Payment Reconciliation
              </h1>
              <p className="text-sm text-ink-muted">
                We are verifying the webhook status with the payment gateway.
              </p>
              <Button asChild variant="outline">
                <Link href="/my-bookings">Check My Bookings</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PaymentStatusPage() {
  return (
    <Suspense fallback={<div className="pt-28 text-center text-sm">Loading status...</div>}>
      <PaymentStatusInner />
    </Suspense>
  );
}
