"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, ArrowRight, Loader2, ShieldCheck, UserCheck } from "lucide-react";
import { useBookingStore } from "@/store";
import { apiClient } from "@/lib/api";
import { DEMO_TAX_RATE } from "@/lib/constants";
import { formatDisplayDate, formatINR, formatTime12h } from "@/lib/utils";
import { BookingProgress } from "@/components/layout/BookingProgress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const passengerSchema = z.object({
  seatId: z.string(),
  seatNumber: z.string(),
  seatFare: z.number(),
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(80, "Full name is too long."),
  age: z
    .number({ invalid_type_error: "Enter a valid age." })
    .int("Age must be a whole number.")
    .min(1, "Age must be at least 1.")
    .max(120, "Enter a valid age."),
  gender: z.enum(["Male", "Female", "Other"]),
  mobile: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number."),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address."),
});

const checkoutFormSchema = z.object({
  passengers: z.array(passengerSchema).min(1),
  acceptedTerms: z.literal(true, {
    errorMap: () => ({
      message: "You must accept the draft demonstration terms to proceed.",
    }),
  }),
});

type CheckoutFormValues = z.infer<typeof checkoutFormSchema>;

export default function CheckoutPage() {
  const router = useRouter();
  const {
    schedule,
    journeyDate,
    selectedSeats,
    boardingPoint,
    droppingPoint,
    passengers: savedPassengers,
    acceptedTerms,
    activeHoldId,
    activeHoldToken,
    setPassengers,
    setActiveApiBooking,
  } = useBookingStore();
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      passengers: selectedSeats.map((s, idx) => {
        const prev = savedPassengers.find((p) => p.seatId === s.id) ?? savedPassengers[idx];
        return {
          seatId: s.id,
          seatNumber: s.number,
          seatFare: s.fare,
          fullName: prev?.fullName ?? "",
          age: prev?.age ?? 26,
          gender: prev?.gender ?? "Male",
          mobile: prev?.mobile ?? "",
          email: prev?.email ?? "",
        };
      }),
      acceptedTerms: acceptedTerms ? true : (false as unknown as true),
    },
  });

  const { fields } = useFieldArray({
    control,
    name: "passengers",
  });

  useEffect(() => {
    if (selectedSeats.length > 0) {
      reset({
        passengers: selectedSeats.map((s, idx) => {
          const prev =
            savedPassengers.find((p) => p.seatId === s.id) ?? savedPassengers[idx];
          return {
            seatId: s.id,
            seatNumber: s.number,
            seatFare: s.fare,
            fullName: prev?.fullName ?? "",
            age: prev?.age ?? 26,
            gender: prev?.gender ?? "Male",
            mobile: prev?.mobile ?? "",
            email: prev?.email ?? "",
          };
        }),
        acceptedTerms: acceptedTerms ? true : (false as unknown as true),
      });
    }
  }, [selectedSeats, savedPassengers, acceptedTerms, reset]);

  if (!schedule || selectedSeats.length === 0) {
    return (
      <div className="min-h-screen bg-canvas pt-24 pb-20">
        <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
          <BookingProgress currentStep={2} />
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-4">
            <h1 className="font-heading text-2xl font-extrabold text-navy">
              Select Seats Before Entering Passenger Details
            </h1>
            <p className="text-sm text-ink-muted">
              Your seat selection is empty. Choose a bus and select at least one
              seat first.
            </p>
            <Button asChild>
              <Link href="/search">Search Buses</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const baseFare = selectedSeats.reduce((sum, s) => sum + s.fare, 0);
  const taxes = Math.round(baseFare * DEMO_TAX_RATE);
  const totalPayable = baseFare + taxes;

  const onSubmit = async (values: CheckoutFormValues) => {
    setPassengers(values.passengers, true);
    setSubmitError(null);

    if (schedule.isLiveApi && activeHoldId && activeHoldToken && boardingPoint && droppingPoint) {
      try {
        setSubmitting(true);
        const created = await apiClient.createBooking(
          {
            holdId: activeHoldId,
            holdToken: activeHoldToken,
            boardingStopId: boardingPoint.id,
            droppingStopId: droppingPoint.id,
            passengers: values.passengers.map((p) => ({
              tripSeatId: p.seatId,
              fullName: p.fullName,
              age: p.age,
              gender:
                p.gender === "Female"
                  ? "FEMALE"
                  : p.gender === "Other"
                  ? "OTHER"
                  : "MALE",
              mobile: p.mobile,
              email: p.email,
            })),
            acceptedTerms: true,
          },
          `booking-${activeHoldId}`
        );
        setActiveApiBooking(created.id, created.pnr);
        router.push("/payment");
      } catch (err) {
        setSubmitError(
          err instanceof Error ? err.message : "Failed to create booking in database."
        );
      } finally {
        setSubmitting(false);
      }
      return;
    }

    router.push("/payment");
  };

  return (
    <div className="min-h-screen bg-canvas pt-24 pb-20">
      <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href={`/bus/${schedule.id}?date=${journeyDate}`}
            className="inline-flex items-center gap-2 text-sm font-bold text-navy hover:text-saffron transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Seat Selection</span>
          </Link>
          <span className="rounded-full bg-saffron-soft px-3 py-1 text-xs font-bold text-saffron-hover">
            Step 2 of 4 • Demonstration Checkout
          </span>
        </div>

        <BookingProgress currentStep={2} />

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="grid grid-cols-1 gap-8 lg:grid-cols-12"
          noValidate
        >
          {/* Left Passenger Forms */}
          <div className="space-y-6 lg:col-span-8">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-saffron-soft text-saffron">
                  <UserCheck className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="font-heading text-xl font-extrabold text-navy">
                    Passenger Information
                  </h1>
                  <p className="text-xs text-ink-muted">
                    Provide traveler details for each selected seat. Fields marked
                    with <span className="text-red-500 font-bold">*</span> are
                    required.
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-6">
                {fields.map((field, index) => {
                  const err = errors.passengers?.[index];
                  return (
                    <div
                      key={field.id}
                      className="rounded-2xl border border-slate-200 bg-canvas p-5 space-y-4"
                    >
                      <div className="flex items-center justify-between border-b border-slate-200/70 pb-3">
                        <span className="font-heading text-sm font-extrabold text-navy">
                          Passenger {index + 1}
                        </span>
                        <span className="rounded-full bg-saffron px-3 py-1 text-xs font-bold text-white">
                          Seat {field.seatNumber} • {formatINR(field.seatFare)}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                        {/* Full Name */}
                        <div className="sm:col-span-6">
                          <label
                            htmlFor={`p-name-${index}`}
                            className="mb-1.5 block text-xs font-bold text-ink"
                          >
                            Full Name <span className="text-red-500">*</span>
                          </label>
                          <Input
                            id={`p-name-${index}`}
                            placeholder="e.g. Aarav Sharma"
                            {...register(`passengers.${index}.fullName`)}
                          />
                          {err?.fullName && (
                            <p className="mt-1 text-xs font-medium text-red-600">
                              {err.fullName.message}
                            </p>
                          )}
                        </div>

                        {/* Age */}
                        <div className="sm:col-span-3">
                          <label
                            htmlFor={`p-age-${index}`}
                            className="mb-1.5 block text-xs font-bold text-ink"
                          >
                            Age <span className="text-red-500">*</span>
                          </label>
                          <Input
                            id={`p-age-${index}`}
                            type="number"
                            min={1}
                            max={120}
                            {...register(`passengers.${index}.age`, {
                              valueAsNumber: true,
                            })}
                          />
                          {err?.age && (
                            <p className="mt-1 text-xs font-medium text-red-600">
                              {err.age.message}
                            </p>
                          )}
                        </div>

                        {/* Gender */}
                        <div className="sm:col-span-3">
                          <label
                            htmlFor={`p-gender-${index}`}
                            className="mb-1.5 block text-xs font-bold text-ink"
                          >
                            Gender <span className="text-red-500">*</span>
                          </label>
                          <select
                            id={`p-gender-${index}`}
                            {...register(`passengers.${index}.gender`)}
                            className="flex h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-ink focus:border-saffron focus:outline-none focus:ring-2 focus:ring-saffron"
                          >
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>

                        {/* Mobile */}
                        <div className="sm:col-span-6">
                          <label
                            htmlFor={`p-mobile-${index}`}
                            className="mb-1.5 block text-xs font-bold text-ink"
                          >
                            Mobile Number <span className="text-red-500">*</span>
                          </label>
                          <Input
                            id={`p-mobile-${index}`}
                            type="tel"
                            placeholder="10-digit mobile (e.g. 9876543210)"
                            {...register(`passengers.${index}.mobile`)}
                          />
                          {err?.mobile && (
                            <p className="mt-1 text-xs font-medium text-red-600">
                              {err.mobile.message}
                            </p>
                          )}
                        </div>

                        {/* Email */}
                        <div className="sm:col-span-6">
                          <label
                            htmlFor={`p-email-${index}`}
                            className="mb-1.5 block text-xs font-bold text-ink"
                          >
                            Email Address <span className="text-red-500">*</span>
                          </label>
                          <Input
                            id={`p-email-${index}`}
                            type="email"
                            placeholder="name@example.com"
                            {...register(`passengers.${index}.email`)}
                          />
                          {err?.email && (
                            <p className="mt-1 text-xs font-medium text-red-600">
                              {err.email.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Terms & Conditions */}
              <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-ink">
                  <input
                    type="checkbox"
                    {...register("acceptedTerms")}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-saffron"
                  />
                  <span>
                    I acknowledge that this is a demonstration booking POC for
                    SHIV SHAKTI TRAVELS and agree to the{" "}
                    <Link
                      href="/terms-and-conditions"
                      className="font-bold text-saffron underline"
                      target="_blank"
                    >
                      Draft Terms &amp; Conditions
                    </Link>{" "}
                    and{" "}
                    <Link
                      href="/cancellation-refund-policy"
                      className="font-bold text-saffron underline"
                      target="_blank"
                    >
                      Draft Cancellation Policy
                    </Link>
                    . <span className="text-red-500 font-bold">*</span>
                  </span>
                </label>
                {errors.acceptedTerms && (
                  <p className="mt-2 text-xs font-semibold text-red-600">
                    {errors.acceptedTerms.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Right Summary Sidebar */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-editorial">
              <div className="border-b border-slate-100 pb-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-saffron">
                  Journey Summary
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
                <div className="flex justify-between">
                  <span className="text-ink-muted">Seats</span>
                  <span className="font-bold text-saffron">
                    {selectedSeats.map((s) => s.number).join(", ")}
                  </span>
                </div>
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-4 text-sm">
                <div className="flex justify-between text-ink-muted">
                  <span>Base Fare ({selectedSeats.length} seat/s)</span>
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
                  <span>Total Payable</span>
                  <span className="text-saffron tabular-nums">
                    {formatINR(totalPayable)}
                  </span>
                </div>
              </div>

              {submitError && (
                <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-600">
                  {submitError}
                </p>
              )}

              <Button type="submit" size="lg" disabled={submitting} className="w-full">
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Saving Booking...</span>
                  </>
                ) : (
                  <>
                    <span>Proceed to Payment</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>

              <p className="flex items-center justify-center gap-1.5 text-[11px] text-ink-muted">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                Entered details remain in browser state only.
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
