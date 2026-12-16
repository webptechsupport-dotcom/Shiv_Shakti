"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CreditCard,
  Info,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { useBookingStore } from "@/store";
import { apiClient } from "@/lib/api";
import { mapApiBookingToRecord } from "@/lib/apiMappers";
import type { PaymentMethod } from "@/types";
import { DEMO_TAX_RATE } from "@/lib/constants";
import { cn, formatDisplayDate, formatINR, formatTime12h } from "@/lib/utils";
import { BookingProgress } from "@/components/layout/BookingProgress";
import { Button } from "@/components/ui/button";

const PAYMENT_OPTIONS: {
  id: PaymentMethod;
  label: string;
  subtitle: string;
  icon: typeof Smartphone;
  demoDetails: string;
}[] = [
  {
    id: "upi",
    label: "UPI (Demo)",
    subtitle: "Simulated Instant UPI App Confirmation",
    icon: Smartphone,
    demoDetails:
      "Uses a mock demonstration handle (demo-travel@upi-preview). No real UPI ID or PIN is collected.",
  },
  {
    id: "card-credit",
    label: "Credit Card (Demo)",
    subtitle: "Simulated Visa / Mastercard / RuPay Flow",
    icon: CreditCard,
    demoDetails:
      "Simulates tokenized demo card authorization (Preview Token •••• 4242). Real card numbers are never requested.",
  },
  {
    id: "card-debit",
    label: "Debit Card (Demo)",
    subtitle: "Simulated Bank Debit Authorization",
    icon: CreditCard,
    demoDetails:
      "Simulates debit card verification without collecting card numbers, CVV, or OTPs.",
  },
  {
    id: "netbanking",
    label: "Net Banking (Demo)",
    subtitle: "Simulated Bank Portal Redirect",
    icon: Building2,
    demoDetails:
      "Simulates an instant bank confirmation using a mock demonstration bank session.",
  },
];

export default function PaymentPage() {
  const router = useRouter();
  const {
    schedule,
    journeyDate,
    selectedSeats,
    passengers,
    boardingPoint,
    droppingPoint,
    paymentMethod,
    activeApiBookingId,
    setPaymentMethod,
    setLastConfirmedBooking,
    completeSimulatedBooking,
  } = useBookingStore();

  const [selectedMethod, setSelectedMethod] =
    useState<PaymentMethod>(paymentMethod || "upi");
  const [status, setStatus] = useState<
    "idle" | "processing" | "failed"
  >("idle");
  const [selectedDemoBank, setSelectedDemoBank] = useState("Demo State Bank");

  if (!schedule || selectedSeats.length === 0 || passengers.length === 0) {
    return (
      <div className="min-h-screen bg-canvas pt-24 pb-20">
        <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
          <BookingProgress currentStep={3} />
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-4">
            <h1 className="font-heading text-2xl font-extrabold text-navy">
              Complete Passenger Details First
            </h1>
            <p className="text-sm text-ink-muted">
              No active booking draft with passenger details was found.
            </p>
            <Button asChild>
              <Link href="/search">Return to Search</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const baseFare = selectedSeats.reduce((sum, s) => sum + s.fare, 0);
  const taxes = Math.round(baseFare * DEMO_TAX_RATE);
  const totalPayable = baseFare + taxes;

  const handleSimulate = async (shouldFail: boolean) => {
    setPaymentMethod(selectedMethod);
    setStatus("processing");

    if (activeApiBookingId) {
      try {
        const order = await apiClient.createPaymentOrder(
          activeApiBookingId,
          `order-${activeApiBookingId}`
        );
        const confirmed = await apiClient.simulateTestPayment({
          bookingId: activeApiBookingId,
          providerOrderId: order.providerOrderId,
          method: selectedMethod,
          simulateFailure: shouldFail,
        });
        const mapped = mapApiBookingToRecord(
          confirmed as unknown as Parameters<typeof mapApiBookingToRecord>[0]
        );
        setLastConfirmedBooking(mapped);
        router.push(`/booking-confirmation?pnr=${mapped.pnr}`);
      } catch {
        setStatus("failed");
      }
      return;
    }

    window.setTimeout(() => {
      if (shouldFail) {
        setStatus("failed");
        return;
      }
      const record = completeSimulatedBooking(selectedMethod);
      if (record) {
        router.push(`/booking-confirmation?pnr=${record.pnr}`);
      } else {
        setStatus("failed");
      }
    }, 1400);
  };

  const activeOpt =
    PAYMENT_OPTIONS.find((p) => p.id === selectedMethod) ?? PAYMENT_OPTIONS[0];

  return (
    <div className="min-h-screen bg-canvas pt-24 pb-20">
      <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/checkout"
            className="inline-flex items-center gap-2 text-sm font-bold text-navy hover:text-saffron transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Passenger Details</span>
          </Link>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
            Demonstration Payment Simulator
          </span>
        </div>

        <BookingProgress currentStep={3} />

        {/* Clear Demonstration Disclaimer */}
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs sm:text-sm text-amber-950">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div>
            <p className="font-bold">
              Demonstration Payment Only — No Real Gateway Connected
            </p>
            <p className="mt-0.5 text-amber-900">
              For your security, this POC never collects real card numbers,
              banking credentials, or UPI PINs. Choose a simulated method below
              and click <strong>Simulate Payment</strong>.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Payment Methods */}
          <div className="space-y-6 lg:col-span-8">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
              <h1 className="font-heading text-xl font-extrabold text-navy">
                Select Simulated Payment Method
              </h1>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {PAYMENT_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = selectedMethod === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={status === "processing"}
                      onClick={() => {
                        setSelectedMethod(opt.id);
                        if (status === "failed") setStatus("idle");
                      }}
                      className={cn(
                        "flex items-start gap-3 rounded-2xl border p-4 text-left transition-all",
                        active
                          ? "border-saffron bg-saffron-soft/60 ring-1 ring-saffron"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      )}
                    >
                      <div
                        className={cn(
                          "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                          active
                            ? "bg-saffron text-white"
                            : "bg-slate-100 text-navy"
                        )}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-heading text-sm font-extrabold text-navy">
                          {opt.label}
                        </p>
                        <p className="mt-0.5 text-xs text-ink-muted">
                          {opt.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Safe Demo Details Box */}
              <div className="rounded-2xl border border-slate-200 bg-canvas p-5 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-navy">
                  {activeOpt.label} Preview
                </p>
                <p className="text-sm text-ink-muted leading-relaxed">
                  {activeOpt.demoDetails}
                </p>

                {selectedMethod === "netbanking" && (
                  <div className="pt-2">
                    <label
                      htmlFor="demo-bank-select"
                      className="mb-1.5 block text-xs font-bold text-ink"
                    >
                      Select Demonstration Bank
                    </label>
                    <select
                      id="demo-bank-select"
                      value={selectedDemoBank}
                      onChange={(e) => setSelectedDemoBank(e.target.value)}
                      className="h-11 w-full max-w-sm rounded-xl border border-slate-200 bg-white px-3 text-sm text-ink focus:border-saffron focus:outline-none"
                    >
                      <option>Demo State Bank</option>
                      <option>Demo National Bank</option>
                      <option>Demo Himalayan Cooperative Bank</option>
                    </select>
                  </div>
                )}
              </div>

              {/* Processing / Failed Feedback */}
              {status === "processing" && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3 rounded-2xl border border-saffron/30 bg-saffron-soft p-5"
                >
                  <Loader2 className="h-6 w-6 animate-spin text-saffron" />
                  <div>
                    <p className="font-heading text-sm font-extrabold text-navy">
                      Simulating Payment Authorization...
                    </p>
                    <p className="text-xs text-ink-muted">
                      Verifying demonstration booking summary and generating PNR.
                    </p>
                  </div>
                </motion.div>
              )}

              {status === "failed" && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  role="alert"
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 p-5 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                    <div>
                      <p className="font-heading text-sm font-extrabold text-red-900">
                        Simulated Payment Failed
                      </p>
                      <p className="text-xs text-red-700">
                        This demonstrates how gateway failures and retries behave
                        without losing passenger details.
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => handleSimulate(false)}
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Retry Payment</span>
                  </Button>
                </motion.div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
                <Button
                  type="button"
                  size="lg"
                  disabled={status === "processing"}
                  onClick={() => handleSimulate(false)}
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>
                    Simulate Payment ({formatINR(totalPayable)})
                  </span>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  disabled={status === "processing"}
                  onClick={() => handleSimulate(true)}
                >
                  Test Failed Payment
                </Button>
              </div>
            </div>
          </div>

          {/* Right Summary */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-editorial">
              <div className="border-b border-slate-100 pb-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-saffron">
                  Order Summary
                </span>
                <h2 className="mt-1 font-heading text-lg font-extrabold text-navy">
                  {schedule.originName} → {schedule.destinationName}
                </h2>
                <p className="mt-1 text-xs text-ink-muted">
                  {formatDisplayDate(journeyDate)} •{" "}
                  {formatTime12h(schedule.departureTime)}
                </p>
                <p className="mt-0.5 text-xs font-semibold text-ink">
                  {schedule.busName}
                </p>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-ink-muted">Passengers</span>
                  <span className="font-semibold text-ink">
                    {passengers.map((p) => p.fullName).join(", ")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-muted">Seats</span>
                  <span className="font-bold text-saffron">
                    {selectedSeats.map((s) => s.number).join(", ")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-muted">Boarding</span>
                  <span className="font-semibold text-ink text-right">
                    {boardingPoint?.name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-muted">Dropping</span>
                  <span className="font-semibold text-ink text-right">
                    {droppingPoint?.name}
                  </span>
                </div>
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-4 text-sm">
                <div className="flex justify-between text-ink-muted">
                  <span>Base Fare</span>
                  <span className="font-semibold text-ink tabular-nums">
                    {formatINR(baseFare)}
                  </span>
                </div>
                <div className="flex justify-between text-ink-muted">
                  <span>Demonstration Taxes (5%)</span>
                  <span className="font-semibold text-ink tabular-nums">
                    {formatINR(taxes)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-100 pt-3 font-heading text-lg font-extrabold text-navy">
                  <span>Total Demo Amount</span>
                  <span className="text-saffron tabular-nums">
                    {formatINR(totalPayable)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
