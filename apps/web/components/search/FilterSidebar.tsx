"use client";

import { RotateCcw } from "lucide-react";
import { AMENITIES } from "@/data";
import type {
  AmenityId,
  BusCategory,
  SearchFilters,
  TimeWindow,
} from "@/types";
import { cn, formatINR } from "@/lib/utils";

const TIME_WINDOWS: { id: TimeWindow; label: string; sub: string }[] = [
  { id: "early-morning", label: "Early Morning", sub: "12 AM – 6 AM" },
  { id: "morning", label: "Morning", sub: "6 AM – 12 PM" },
  { id: "afternoon", label: "Afternoon", sub: "12 PM – 6 PM" },
  { id: "night", label: "Evening / Night", sub: "6 PM – 12 AM" },
];

const CATEGORIES: BusCategory[] = [
  "Volvo Multi-Axle AC Sleeper",
  "Luxury AC Semi-Sleeper",
  "Premium AC Seater",
  "Deluxe Non-AC Seater",
];

interface FilterSidebarProps {
  filters: SearchFilters;
  onChange: (next: SearchFilters) => void;
  onReset: () => void;
  availableBoardingPoints: string[];
  availableDroppingPoints: string[];
  maxFareLimit: number;
}

export function FilterSidebar({
  filters,
  onChange,
  onReset,
  availableBoardingPoints,
  availableDroppingPoints,
  maxFareLimit,
}: FilterSidebarProps) {
  const toggleItem = <T,>(arr: T[], val: T): T[] =>
    arr.includes(val) ? arr.filter((i) => i !== val) : [...arr, val];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <h2 className="font-heading text-base font-extrabold text-navy">
          Filters
        </h2>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs font-bold text-saffron hover:text-saffron-hover"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset All
        </button>
      </div>

      {/* Price Range */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">
            Max Ticket Price
          </span>
          <span className="text-xs font-extrabold text-navy tabular-nums">
            Up to {formatINR(filters.priceRange[1])}
          </span>
        </div>
        <input
          type="range"
          min={300}
          max={maxFareLimit}
          step={50}
          value={filters.priceRange[1]}
          onChange={(e) =>
            onChange({
              ...filters,
              priceRange: [0, Number(e.target.value)],
            })
          }
          aria-label="Maximum ticket price"
          className="w-full accent-saffron cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-ink-muted tabular-nums">
          <span>₹300</span>
          <span>{formatINR(maxFareLimit)}</span>
        </div>
      </div>

      {/* AC / Non-AC & Seater / Sleeper */}
      <div className="space-y-2.5 border-t border-slate-100 pt-4">
        <span className="block text-xs font-bold uppercase tracking-wider text-ink-muted">
          Coach Type
        </span>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              { id: "ac", label: "AC" },
              { id: "non-ac", label: "Non-AC" },
            ] as const
          ).map((opt) => {
            const active = filters.acTypes.includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() =>
                  onChange({
                    ...filters,
                    acTypes: toggleItem(filters.acTypes, opt.id),
                  })
                }
                className={cn(
                  "rounded-xl border px-3 py-2 text-xs font-bold transition-colors",
                  active
                    ? "border-saffron bg-saffron-soft text-saffron-hover"
                    : "border-slate-200 bg-white text-ink hover:border-slate-300"
                )}
              >
                {opt.label}
              </button>
            );
          })}
          {(
            [
              { id: "seater", label: "Seater" },
              { id: "sleeper", label: "Sleeper" },
            ] as const
          ).map((opt) => {
            const active = filters.seatTypes.includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() =>
                  onChange({
                    ...filters,
                    seatTypes: toggleItem(filters.seatTypes, opt.id),
                  })
                }
                className={cn(
                  "rounded-xl border px-3 py-2 text-xs font-bold transition-colors",
                  active
                    ? "border-saffron bg-saffron-soft text-saffron-hover"
                    : "border-slate-200 bg-white text-ink hover:border-slate-300"
                )}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Departure Time */}
      <div className="space-y-2.5 border-t border-slate-100 pt-4">
        <span className="block text-xs font-bold uppercase tracking-wider text-ink-muted">
          Departure Time
        </span>
        <div className="grid grid-cols-2 gap-2">
          {TIME_WINDOWS.map((win) => {
            const active = filters.departureWindows.includes(win.id);
            return (
              <button
                key={win.id}
                type="button"
                onClick={() =>
                  onChange({
                    ...filters,
                    departureWindows: toggleItem(filters.departureWindows, win.id),
                  })
                }
                className={cn(
                  "rounded-xl border p-2 text-left transition-colors",
                  active
                    ? "border-saffron bg-saffron-soft text-saffron-hover"
                    : "border-slate-200 bg-white text-ink hover:border-slate-300"
                )}
              >
                <span className="block text-[11px] font-bold">{win.label}</span>
                <span className="block text-[10px] text-ink-muted">
                  {win.sub}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Arrival Time */}
      <div className="space-y-2.5 border-t border-slate-100 pt-4">
        <span className="block text-xs font-bold uppercase tracking-wider text-ink-muted">
          Arrival Time
        </span>
        <div className="grid grid-cols-2 gap-2">
          {TIME_WINDOWS.map((win) => {
            const active = filters.arrivalWindows.includes(win.id);
            return (
              <button
                key={win.id}
                type="button"
                onClick={() =>
                  onChange({
                    ...filters,
                    arrivalWindows: toggleItem(filters.arrivalWindows, win.id),
                  })
                }
                className={cn(
                  "rounded-xl border p-2 text-left transition-colors",
                  active
                    ? "border-saffron bg-saffron-soft text-saffron-hover"
                    : "border-slate-200 bg-white text-ink hover:border-slate-300"
                )}
              >
                <span className="block text-[11px] font-bold">{win.label}</span>
                <span className="block text-[10px] text-ink-muted">
                  {win.sub}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bus Category */}
      <div className="space-y-2 border-t border-slate-100 pt-4">
        <span className="block text-xs font-bold uppercase tracking-wider text-ink-muted">
          Bus Category
        </span>
        <div className="space-y-1.5">
          {CATEGORIES.map((cat) => {
            const active = filters.categories.includes(cat);
            return (
              <label
                key={cat}
                className="flex cursor-pointer items-center gap-2.5 rounded-lg py-1 text-xs font-medium text-ink"
              >
                <input
                  type="checkbox"
                  checked={active}
                  onChange={() =>
                    onChange({
                      ...filters,
                      categories: toggleItem(filters.categories, cat),
                    })
                  }
                  className="h-4 w-4 rounded border-slate-300 accent-saffron"
                />
                <span>{cat}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Amenities */}
      <div className="space-y-2 border-t border-slate-100 pt-4">
        <span className="block text-xs font-bold uppercase tracking-wider text-ink-muted">
          Amenities (Demo)
        </span>
        <div className="flex flex-wrap gap-1.5">
          {AMENITIES.slice(0, 8).map((a) => {
            const active = filters.amenities.includes(a.id);
            return (
              <button
                key={a.id}
                type="button"
                onClick={() =>
                  onChange({
                    ...filters,
                    amenities: toggleItem(filters.amenities, a.id as AmenityId),
                  })
                }
                className={cn(
                  "rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors",
                  active
                    ? "border-saffron bg-saffron-soft text-saffron-hover"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                )}
              >
                {a.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Boarding Points */}
      {availableBoardingPoints.length > 0 && (
        <div className="space-y-2 border-t border-slate-100 pt-4">
          <span className="block text-xs font-bold uppercase tracking-wider text-ink-muted">
            Boarding Points
          </span>
          <div className="space-y-1.5">
            {availableBoardingPoints.map((bp) => (
              <label
                key={bp}
                className="flex cursor-pointer items-center gap-2 text-xs text-ink"
              >
                <input
                  type="checkbox"
                  checked={filters.boardingPoints.includes(bp)}
                  onChange={() =>
                    onChange({
                      ...filters,
                      boardingPoints: toggleItem(filters.boardingPoints, bp),
                    })
                  }
                  className="h-4 w-4 rounded border-slate-300 accent-saffron"
                />
                <span className="truncate">{bp}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Dropping Points */}
      {availableDroppingPoints.length > 0 && (
        <div className="space-y-2 border-t border-slate-100 pt-4">
          <span className="block text-xs font-bold uppercase tracking-wider text-ink-muted">
            Dropping Points
          </span>
          <div className="space-y-1.5">
            {availableDroppingPoints.map((dp) => (
              <label
                key={dp}
                className="flex cursor-pointer items-center gap-2 text-xs text-ink"
              >
                <input
                  type="checkbox"
                  checked={filters.droppingPoints.includes(dp)}
                  onChange={() =>
                    onChange({
                      ...filters,
                      droppingPoints: toggleItem(filters.droppingPoints, dp),
                    })
                  }
                  className="h-4 w-4 rounded border-slate-300 accent-saffron"
                />
                <span className="truncate">{dp}</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
