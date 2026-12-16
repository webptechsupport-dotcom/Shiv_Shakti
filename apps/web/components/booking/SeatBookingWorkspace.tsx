"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, ArrowRight, Clock, Loader2, Timer } from "lucide-react";
import type { BusSchedule, SeatDefinition } from "@/types";
import { useBookingStore } from "@/store";
import { useCountdown } from "@/hooks";
import { apiClient } from "@/lib/api";
import { mapTripSeatsToDefinitions } from "@/lib/apiMappers";
import { DEMO_TAX_RATE } from "@/lib/constants";
import { formatDisplayDate, formatINR, formatTime12h } from "@/lib/utils";
import { SeatMap } from "@/components/seats/SeatMap";
import { BoardingDroppingSelector } from "@/components/booking/BoardingDroppingSelector";
import { Button } from "@/components/ui/button";

interface SeatBookingWorkspaceProps {
  schedule: BusSchedule;
  journeyDate: string;
}

export function SeatBookingWorkspace({
  schedule,
  journeyDate,
}: SeatBookingWorkspaceProps) {
  const router = useRouter();
  const {
    schedule: activeSchedule,
    selectedSeats,
    boardingPoint,
    droppingPoint,
    reservationExpiresAt,
    initBookingForSchedule,
    toggleSeat,
    setBoardingPoint,
    setDroppingPoint,
    setActiveHold,
    resetReservationTimer,
  } = useBookingStore();

  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [stepError, setStepError] = useState<string | null>(null);
  const [locking, setLocking] = useState(false);

  const { data: liveTripSeats, isLoading: seatsLoading } = useQuery({
    queryKey: ["trip-seats", schedule.id],
    queryFn: () => apiClient.getTripSeats(schedule.id),
    enabled: Boolean(schedule.isLiveApi),
  });

  const resolvedSchedule: BusSchedule =
    schedule.isLiveApi && liveTripSeats && liveTripSeats.length > 0
      ? {
          ...schedule,
          seats: mapTripSeatsToDefinitions(liveTripSeats),
        }
      : schedule;

  const { formatted, isExpired } = useCountdown(
    activeSchedule?.id === schedule.id ? reservationExpiresAt : null
  );

  useEffect(() => {
    initBookingForSchedule(resolvedSchedule, journeyDate);
  }, [schedule.id, journeyDate, liveTripSeats?.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const activeSelected =
    activeSchedule?.id === schedule.id ? selectedSeats : [];
  const activeBoarding =
    activeSchedule?.id === schedule.id && boardingPoint
      ? boardingPoint
      : resolvedSchedule.boardingPoints[0];
  const activeDropping =
    activeSchedule?.id === schedule.id && droppingPoint
      ? droppingPoint
      : resolvedSchedule.droppingPoints[0];

  const baseFare = activeSelected.reduce((sum, s) => sum + s.fare, 0);
  const taxes = Math.round(baseFare * DEMO_TAX_RATE);
  const totalPayable = baseFare + taxes;

  const handleToggleSeat = (seat: SeatDefinition) => {
    setStepError(null);
    const res = toggleSeat(seat);
    if (!res.ok && res.reason) {
      setFeedbackMsg(res.reason);
    } else {
      setFeedbackMsg(null);
    }
  };

  const handleContinue = async () => {
    if (activeSelected.length === 0) {
      setStepError("Please select at least one available seat to continue.");
      return;
    }
    if (!activeBoarding || !activeDropping) {
      setStepError("Please choose both boarding and dropping points.");
      return;
    }

    if (resolvedSchedule.isLiveApi) {
      try {
        setLocking(true);
        setStepError(null);
        const hold = await apiClient.createSeatHold(
          {
            tripId: resolvedSchedule.id,
            tripSeatIds: activeSelected.map((s) => s.id),
          },
          `hold-${resolvedSchedule.id}-${Date.now()}`
        );
        setActiveHold(hold.id, hold.holdToken, hold.expiresAt);
        router.push("/checkout");
      } catch (err) {
        setStepError(
          err instanceof Error
            ? err.message
            : "Could not lock selected seats in backend."
        );
      } finally {
        setLocking(false);
      }
      return;
    }

    router.push("/checkout");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs">
        <div className="flex items-center gap-2 text-ink-muted">
          <AlertCircle className="h-4 w-4 text-saffron shrink-0" />
          <span>
            {resolvedSchedule.isLiveApi ? (
              <>
                <strong className="text-ink">Live Backend Inventory:</strong>{" "}
                Selected seats are locked atomically in PostgreSQL &amp; Redis
                for 10 minutes on Continue.
              </>
            ) : (
              <>
                <strong className="text-ink">
                  Offline Frontend Seat Hold Simulation:
                </strong>{" "}
                Backend API is not connected; holding seats in browser state.
              </>
            )}
          </span>
        </div>

        {activeSelected.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 font-bold text-amber-900 tabular-nums">
              <Timer className="h-3.5 w-3.5 text-amber-700" />
              {isExpired ? "Hold Expired" : `Seat Hold: ${formatted}`}
            </span>
            {isExpired && (
              <button
                type="button"
                onClick={resetReservationTimer}
                className="text-xs font-bold text-saffron underline"
              >
                Reset Timer
              </button>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <h3 className="mb-4 font-heading text-lg font-extrabold text-navy">
              1. Choose Your Seats
            </h3>
            {seatsLoading ? (
              <div className="flex items-center justify-center py-14 text-sm text-ink-muted gap-2">
                <Loader2 className="h-4 w-4 animate-spin text-saffron" />
                <span>Loading live seat availability...</span>
              </div>
            ) : (
              <SeatMap
                layoutType={resolvedSchedule.layoutType}
                seats={resolvedSchedule.seats}
                selectedSeatIds={activeSelected.map((s) => s.id)}
                onToggleSeat={handleToggleSeat}
                feedbackMsg={feedbackMsg}
              />
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <h3 className="mb-5 font-heading text-lg font-extrabold text-navy">
              2. Boarding &amp; Dropping Locations
            </h3>
            <BoardingDroppingSelector
              boardingPoints={resolvedSchedule.boardingPoints}
              droppingPoints={resolvedSchedule.droppingPoints}
              selectedBoardingId={activeBoarding?.id}
              selectedDroppingId={activeDropping?.id}
              onSelectBoarding={setBoardingPoint}
              onSelectDropping={setDroppingPoint}
            />
          </div>
        </div>

        <div className="lg:col-span-4">
          <div className="sticky top-24 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-editorial">
            <div className="border-b border-slate-100 pb-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-saffron">
                Booking Summary
              </span>
              <h3 className="mt-1 font-heading text-lg font-extrabold text-navy">
                {resolvedSchedule.originName} → {resolvedSchedule.destinationName}
              </h3>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-muted">
                <Clock className="h-3.5 w-3.5" />
                {formatDisplayDate(journeyDate)} •{" "}
                {formatTime12h(resolvedSchedule.departureTime)}
              </p>
              <p className="mt-0.5 text-xs font-medium text-ink">
                {resolvedSchedule.busName}
              </p>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="block font-bold uppercase tracking-wider text-ink-muted text-[10px]">
                  Boarding
                </span>
                <span className="mt-0.5 block font-semibold text-ink">
                  {activeBoarding?.name} ({formatTime12h(activeBoarding?.time || "")})
                </span>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="block font-bold uppercase tracking-wider text-ink-muted text-[10px]">
                  Dropping
                </span>
                <span className="mt-0.5 block font-semibold text-ink">
                  {activeDropping?.name} ({formatTime12h(activeDropping?.time || "")})
                </span>
              </div>
            </div>

            <div className="space-y-2 border-t border-slate-100 pt-4">
              <div className="flex items-center justify-between text-xs font-bold text-ink">
                <span>Selected Seats ({activeSelected.length})</span>
                <span className="text-ink-muted">
                  {activeSelected.length} Passenger
                  {activeSelected.length === 1 ? "" : "s"}
                </span>
              </div>

              {activeSelected.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-200 py-3 text-center text-xs text-ink-muted">
                  Tap available seats on the map to select.
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {activeSelected.map((seat) => (
                    <span
                      key={seat.id}
                      className="inline-flex items-center gap-1 rounded-lg bg-saffron-soft px-2.5 py-1 text-xs font-bold text-saffron-hover"
                    >
                      {seat.number} ({formatINR(seat.fare)})
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2 border-t border-slate-100 pt-4 text-sm">
              <div className="flex justify-between text-ink-muted">
                <span>Base Fare</span>
                <span className="font-semibold text-ink tabular-nums">
                  {formatINR(baseFare)}
                </span>
              </div>
              <div className="flex justify-between text-ink-muted">
                <span>Taxes (5%)</span>
                <span className="font-semibold text-ink tabular-nums">
                  {formatINR(taxes)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-2.5 font-heading text-base font-extrabold text-navy">
                <span>Total Payable</span>
                <span className="text-saffron tabular-nums">
                  {formatINR(totalPayable)}
                </span>
              </div>
            </div>

            {stepError && (
              <p
                role="alert"
                className="rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-600"
              >
                {stepError}
              </p>
            )}

            <Button
              type="button"
              size="lg"
              disabled={locking}
              onClick={handleContinue}
              className="w-full"
            >
              {locking ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Locking Seats...</span>
                </>
              ) : (
                <>
                  <span>Continue Booking</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
