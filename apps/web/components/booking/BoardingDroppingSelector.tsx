"use client";

import { MapPin } from "lucide-react";
import type { BoardingDroppingPoint } from "@/types";
import { cn, formatTime12h } from "@/lib/utils";

interface BoardingDroppingSelectorProps {
  boardingPoints: BoardingDroppingPoint[];
  droppingPoints: BoardingDroppingPoint[];
  selectedBoardingId?: string;
  selectedDroppingId?: string;
  onSelectBoarding: (pt: BoardingDroppingPoint) => void;
  onSelectDropping: (pt: BoardingDroppingPoint) => void;
}

export function BoardingDroppingSelector({
  boardingPoints,
  droppingPoints,
  selectedBoardingId,
  selectedDroppingId,
  onSelectBoarding,
  onSelectDropping,
}: BoardingDroppingSelectorProps) {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      {/* Boarding Points */}
      <div className="space-y-3">
        <h4 className="font-heading text-sm font-bold uppercase tracking-wider text-navy">
          Select Boarding Point
        </h4>
        <div className="space-y-2.5" role="radiogroup" aria-label="Boarding Points">
          {boardingPoints.map((pt) => {
            const active = pt.id === selectedBoardingId;
            return (
              <button
                key={pt.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onSelectBoarding(pt)}
                className={cn(
                  "flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-all",
                  active
                    ? "border-saffron bg-saffron-soft/60 ring-1 ring-saffron"
                    : "border-slate-200 bg-white hover:border-slate-300"
                )}
              >
                <span
                  className={cn(
                    "mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                    active ? "border-saffron" : "border-slate-300"
                  )}
                >
                  {active && (
                    <span className="h-2 w-2 rounded-full bg-saffron" />
                  )}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-ink">
                      {pt.name}
                    </span>
                    <span className="shrink-0 rounded-md bg-navy/5 px-2 py-0.5 text-xs font-bold text-navy tabular-nums">
                      {formatTime12h(pt.time)}
                    </span>
                  </div>
                  <p className="mt-1 flex items-start gap-1 text-xs text-ink-muted">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-saffron" />
                    <span>
                      {pt.landmark} — {pt.address}
                    </span>
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Dropping Points */}
      <div className="space-y-3">
        <h4 className="font-heading text-sm font-bold uppercase tracking-wider text-navy">
          Select Dropping Point
        </h4>
        <div className="space-y-2.5" role="radiogroup" aria-label="Dropping Points">
          {droppingPoints.map((pt) => {
            const active = pt.id === selectedDroppingId;
            return (
              <button
                key={pt.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onSelectDropping(pt)}
                className={cn(
                  "flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-all",
                  active
                    ? "border-saffron bg-saffron-soft/60 ring-1 ring-saffron"
                    : "border-slate-200 bg-white hover:border-slate-300"
                )}
              >
                <span
                  className={cn(
                    "mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                    active ? "border-saffron" : "border-slate-300"
                  )}
                >
                  {active && (
                    <span className="h-2 w-2 rounded-full bg-saffron" />
                  )}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-ink">
                      {pt.name}
                    </span>
                    <span className="shrink-0 rounded-md bg-navy/5 px-2 py-0.5 text-xs font-bold text-navy tabular-nums">
                      {formatTime12h(pt.time)}
                    </span>
                  </div>
                  <p className="mt-1 flex items-start gap-1 text-xs text-ink-muted">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-navy" />
                    <span>
                      {pt.landmark} — {pt.address}
                    </span>
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
