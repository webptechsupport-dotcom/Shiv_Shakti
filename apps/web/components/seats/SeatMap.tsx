"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Info } from "lucide-react";
import type { DeckType, SeatDefinition, SeatLayoutType } from "@/types";
import { cn, formatINR } from "@/lib/utils";

interface SeatMapProps {
  layoutType: SeatLayoutType;
  seats: SeatDefinition[];
  selectedSeatIds: string[];
  onToggleSeat: (seat: SeatDefinition) => void;
  feedbackMsg?: string | null;
}

export function SeatMap({
  layoutType,
  seats,
  selectedSeatIds,
  onToggleSeat,
  feedbackMsg,
}: SeatMapProps) {
  const hasUpperDeck = seats.some((s) => s.deck === "upper");
  const [activeDeck, setActiveDeck] = useState<DeckType>("lower");

  const deckSeats = hasUpperDeck
    ? seats.filter((s) => s.deck === activeDeck)
    : seats;

  const maxRow = Math.max(...deckSeats.map((s) => s.row), 0);
  const rows = Array.from({ length: maxRow + 1 }, (_, i) => i);

  const renderSeatButton = (seat: SeatDefinition | undefined) => {
    if (!seat) return <div className="h-11 w-11" />;
    const isSelected = selectedSeatIds.includes(seat.id);
    const isDisabled = seat.status === "booked" || seat.status === "reserved";
    const isSleeper = seat.kind === "sleeper";

    const statusClasses = isSelected
      ? "bg-saffron border-saffron text-white shadow-sm ring-2 ring-saffron/25"
      : seat.status === "booked"
      ? "bg-slate-200 border-slate-300 text-slate-400 cursor-not-allowed"
      : seat.status === "reserved"
      ? "bg-amber-100 border-amber-400 text-amber-800 cursor-not-allowed"
      : "bg-white border-slate-300 text-ink hover:border-saffron hover:bg-saffron-soft/50";

    return (
      <motion.button
        key={seat.id}
        type="button"
        disabled={isDisabled}
        whileTap={isDisabled ? undefined : { scale: 0.94 }}
        onClick={() => onToggleSeat(seat)}
        title={`Seat ${seat.number} • ${formatINR(seat.fare)} (${isSelected ? "Selected" : seat.status})`}
        aria-label={`Seat ${seat.number}, ${formatINR(seat.fare)}, ${
          isSelected ? "selected" : seat.status
        }`}
        className={cn(
          "relative flex flex-col items-center justify-center rounded-xl border-2 font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron",
          isSleeper ? "h-20 w-12 sm:w-14" : "h-11 w-11 sm:h-12 sm:w-12",
          statusClasses
        )}
      >
        <span className="text-[11px] leading-none">{seat.number}</span>
        <span
          className={cn(
            "mt-1 text-[9.5px] font-semibold tabular-nums leading-none",
            isSelected
              ? "text-white/95"
              : isDisabled
              ? "opacity-70"
              : "text-ink-muted"
          )}
        >
          ₹{seat.fare}
        </span>
        {isSleeper && (
          <span
            className={cn(
              "mt-1.5 h-1 w-6 rounded-full",
              isSelected
                ? "bg-white/60"
                : seat.status === "booked"
                ? "bg-slate-300"
                : "bg-slate-200"
            )}
          />
        )}
      </motion.button>
    );
  };

  return (
    <div className="space-y-5">
      {/* Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3">
        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-ink">
          <span className="inline-flex items-center gap-2">
            <span className="h-4 w-4 rounded border-2 border-slate-300 bg-white" />
            Available
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-4 w-4 rounded border-2 border-saffron bg-saffron" />
            Selected
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-4 w-4 rounded border-2 border-slate-300 bg-slate-200" />
            Booked
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-4 w-4 rounded border-2 border-amber-400 bg-amber-100" />
            Temp. Reserved
          </span>
        </div>

        {hasUpperDeck && (
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            {(["lower", "upper"] as const).map((deck) => (
              <button
                key={deck}
                type="button"
                onClick={() => setActiveDeck(deck)}
                className={cn(
                  "rounded-lg px-3.5 py-1.5 text-xs font-bold capitalize transition-colors",
                  activeDeck === deck
                    ? "bg-navy text-white"
                    : "text-slate-600 hover:text-navy"
                )}
              >
                {deck} Deck
              </button>
            ))}
          </div>
        )}
      </div>

      {feedbackMsg && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-900"
        >
          <Info className="h-4 w-4 shrink-0 text-amber-600" />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {/* Coach Chassis Frame */}
      <div className="mx-auto max-w-md rounded-3xl border-2 border-slate-200 bg-white p-5 shadow-sm">
        {/* Driver Cabin / Front */}
        <div className="mb-5 flex items-center justify-between border-b border-dashed border-slate-200 pb-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
            {hasUpperDeck ? `${activeDeck.toUpperCase()} DECK` : "COACH CABIN"} •{" "}
            {layoutType === "2x2-seater"
              ? "2+2 Seater"
              : layoutType === "2x1-seater"
              ? "2+1 Executive"
              : "2+1 Sleeper"}
          </div>
          <div className="flex items-center gap-2 rounded-lg bg-slate-100 px-2.5 py-1.5 text-[11px] font-semibold text-slate-600">
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 text-navy"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <circle cx="12" cy="12" r="2" />
              <path d="M12 14v7M3.6 9h16.8" />
            </svg>
            <span>Driver</span>
          </div>
        </div>

        {/* Seat Rows */}
        <div className="space-y-3">
          {rows.map((r) => {
            const rowSeats = deckSeats.filter((s) => s.row === r);
            if (layoutType === "2x2-seater") {
              const c0 = rowSeats.find((s) => s.col === 0);
              const c1 = rowSeats.find((s) => s.col === 1);
              const c2 = rowSeats.find((s) => s.col === 2);
              const c3 = rowSeats.find((s) => s.col === 3);

              return (
                <div
                  key={r}
                  className="flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2">
                    {renderSeatButton(c0)}
                    {renderSeatButton(c1)}
                  </div>
                  <div className="flex w-8 items-center justify-center text-[10px] font-medium text-slate-300">
                    {r === 0 ? "Aisle" : "•"}
                  </div>
                  <div className="flex items-center gap-2">
                    {renderSeatButton(c2)}
                    {renderSeatButton(c3)}
                  </div>
                </div>
              );
            }

            // 2x1-seater or sleeper-2x1: left single (col 0) | aisle | right pair (col 1, col 2)
            const left = rowSeats.find((s) => s.col === 0);
            const rightInner = rowSeats.find((s) => s.col === 1);
            const rightWindow = rowSeats.find((s) => s.col === 2);

            return (
              <div
                key={r}
                className="flex items-center justify-between gap-2"
              >
                <div>{renderSeatButton(left)}</div>
                <div className="flex flex-1 items-center justify-center text-[10px] font-medium text-slate-300">
                  {r === 0 ? "Aisle" : "•"}
                </div>
                <div className="flex items-center gap-2">
                  {renderSeatButton(rightInner)}
                  {renderSeatButton(rightWindow)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
