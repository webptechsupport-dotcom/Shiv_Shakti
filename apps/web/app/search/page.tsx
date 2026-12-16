"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Calendar, Database, Edit3, SlidersHorizontal, X } from "lucide-react";
import { CITIES } from "@/data";
import { busService } from "@/services";
import { apiClient } from "@/lib/api";
import { mapTripToBusSchedule } from "@/lib/apiMappers";
import type { SearchFilters, SortOption } from "@/types";
import { formatDisplayDate, getTodayISO } from "@/lib/utils";
import { FloatingSearchWidget } from "@/components/home/FloatingSearchWidget";
import { FilterSidebar } from "@/components/search/FilterSidebar";
import { BusResultCard } from "@/components/search/BusResultCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const DEFAULT_FILTERS: SearchFilters = {
  priceRange: [0, 3000],
  departureWindows: [],
  arrivalWindows: [],
  acTypes: [],
  seatTypes: [],
  categories: [],
  amenities: [],
  boardingPoints: [],
  droppingPoints: [],
};

const SORT_OPTIONS: { id: SortOption; label: string }[] = [
  { id: "lowest-price", label: "Lowest Price" },
  { id: "highest-price", label: "Highest Price" },
  { id: "earliest-departure", label: "Earliest Departure" },
  { id: "shortest-duration", label: "Shortest Duration" },
  { id: "most-seats", label: "Most Available Seats" },
];

function SearchPageInner() {
  const params = useSearchParams();
  const fromParam = params.get("from") || "";
  const toParam = params.get("to") || "";
  const dateParam = params.get("date") || getTodayISO();

  const [modifyOpen, setModifyOpen] = useState(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [filters, setFilters] = useState<SearchFilters>(DEFAULT_FILTERS);
  const [sortBy, setSortBy] = useState<SortOption>("lowest-price");
  const [expandedBusId, setExpandedBusId] = useState<string | null>(null);

  const {
    data: liveTrips,
    isLoading: isApiLoading,
    isError: isApiError,
  } = useQuery({
    queryKey: ["trips-search", fromParam, toParam, dateParam],
    queryFn: () =>
      apiClient.searchTrips({
        from: fromParam,
        to: toParam,
        date: dateParam,
      }),
    retry: false,
  });

  const isLoading = isApiLoading;

  useEffect(() => {
    setExpandedBusId(null);
  }, [fromParam, toParam, dateParam]);

  const usingLiveApi = !isApiError && Array.isArray(liveTrips);

  const matchedRouteBuses = useMemo(() => {
    if (usingLiveApi) {
      return liveTrips.map((t) => mapTripToBusSchedule(t));
    }
    return busService.searchBuses(fromParam, toParam);
  }, [usingLiveApi, liveTrips, fromParam, toParam]);

  const maxFareLimit = useMemo(() => {
    if (matchedRouteBuses.length === 0) return 2500;
    return Math.max(...matchedRouteBuses.map((b) => b.baseFare), 2000);
  }, [matchedRouteBuses]);

  const availableBoardingPoints = useMemo(() => {
    const set = new Set<string>();
    matchedRouteBuses.forEach((b) =>
      b.boardingPoints.forEach((bp) => set.add(bp.name))
    );
    return Array.from(set);
  }, [matchedRouteBuses]);

  const availableDroppingPoints = useMemo(() => {
    const set = new Set<string>();
    matchedRouteBuses.forEach((b) =>
      b.droppingPoints.forEach((dp) => set.add(dp.name))
    );
    return Array.from(set);
  }, [matchedRouteBuses]);

  const filteredBuses = useMemo(
    () => busService.filterAndSort(matchedRouteBuses, filters, sortBy),
    [matchedRouteBuses, filters, sortBy]
  );

  const originName =
    CITIES.find((c) => c.id === fromParam)?.name || "All Origins";
  const destName =
    CITIES.find((c) => c.id === toParam)?.name || "All Destinations";

  return (
    <div className="min-h-screen bg-canvas pt-20 pb-20">
      {/* Route Summary Banner */}
      <div className="border-b border-white/10 bg-navy py-8 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-saffron-light">
                <Database className="h-3.5 w-3.5" />
                {usingLiveApi
                  ? "Live PostgreSQL Inventory"
                  : "Offline Demo Fallback (API Unreachable)"}
              </span>
              <h1 className="mt-1 flex flex-wrap items-center gap-2 font-heading text-2xl font-extrabold sm:text-3xl">
                <span>{originName}</span>
                <ArrowRight className="h-5 w-5 text-saffron" />
                <span>{destName}</span>
              </h1>
              <p className="mt-1.5 flex items-center gap-2 text-xs text-slate-300 sm:text-sm">
                <Calendar className="h-4 w-4 text-saffron-light" />
                <span>{formatDisplayDate(dateParam)}</span>
                <span>•</span>
                <span>{filteredBuses.length} Coaches Available</span>
              </p>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={() => setModifyOpen((v) => !v)}
              className="border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white self-start sm:self-auto"
            >
              <Edit3 className="h-4 w-4" />
              <span>{modifyOpen ? "Close Search" : "Modify Search"}</span>
            </Button>
          </div>

          {modifyOpen && (
            <div className="mt-6">
              <FloatingSearchWidget
                initialFrom={fromParam || "delhi"}
                initialTo={toParam || "dharamshala"}
                initialDate={dateParam}
                compact
                onSearched={() => setModifyOpen(false)}
              />
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Desktop Filter Sidebar */}
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <FilterSidebar
                filters={filters}
                onChange={setFilters}
                onReset={() => setFilters(DEFAULT_FILTERS)}
                availableBoardingPoints={availableBoardingPoints}
                availableDroppingPoints={availableDroppingPoints}
                maxFareLimit={maxFareLimit}
              />
            </div>
          </aside>

          {/* Results Column */}
          <div className="space-y-5 lg:col-span-9">
            {/* Sorting + Mobile Filter Trigger */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 sm:px-5">
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setMobileFilterOpen(true)}
                  className="lg:hidden"
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  <span>Filters</span>
                </Button>
                <span className="text-xs font-bold text-ink-muted sm:text-sm">
                  Showing{" "}
                  <strong className="text-navy">{filteredBuses.length}</strong>{" "}
                  of {matchedRouteBuses.length} buses
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 hidden text-xs font-bold text-ink-muted sm:inline">
                  Sort by:
                </span>
                {SORT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSortBy(opt.id)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors ${
                      sortBy === opt.id
                        ? "bg-navy text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Loading Skeletons */}
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
                  >
                    <div className="flex items-center gap-4">
                      <Skeleton className="h-24 w-36" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-5 w-48" />
                        <Skeleton className="h-4 w-32" />
                      </div>
                      <Skeleton className="h-10 w-28" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredBuses.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-4">
                <h2 className="font-heading text-xl font-extrabold text-navy">
                  No Coaches Match Your Current Selection
                </h2>
                <p className="mx-auto max-w-md text-sm text-ink-muted">
                  Try clearing some filters or browsing all demonstration routes
                  across our network.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setFilters(DEFAULT_FILTERS)}
                  >
                    Reset Filters
                  </Button>
                  <Button
                    type="button"
                    onClick={() => setModifyOpen(true)}
                  >
                    Change Route
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredBuses.map((bus) => (
                  <BusResultCard
                    key={bus.id}
                    bus={bus}
                    journeyDate={dateParam}
                    isExpanded={expandedBusId === bus.id}
                    onToggleExpand={() =>
                      setExpandedBusId((cur) =>
                        cur === bus.id ? null : bus.id
                      )
                    }
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Bottom Sheet Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end bg-navy/60 backdrop-blur-sm lg:hidden">
          <div className="max-h-[85vh] overflow-y-auto rounded-t-3xl bg-white p-6 shadow-floating">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-heading text-lg font-extrabold text-navy">
                Filter Coaches
              </span>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setMobileFilterOpen(false)}
                className="rounded-xl bg-slate-100 p-2 text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <FilterSidebar
              filters={filters}
              onChange={setFilters}
              onReset={() => setFilters(DEFAULT_FILTERS)}
              availableBoardingPoints={availableBoardingPoints}
              availableDroppingPoints={availableDroppingPoints}
              maxFareLimit={maxFareLimit}
            />
            <div className="mt-6 sticky bottom-0 bg-white pt-3 border-t border-slate-100">
              <Button
                type="button"
                className="w-full"
                onClick={() => setMobileFilterOpen(false)}
              >
                Show {filteredBuses.length} Coaches
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 pt-28 pb-16">
          <Skeleton className="h-28 w-full mb-6" />
          <Skeleton className="h-64 w-full" />
        </div>
      }
    >
      <SearchPageInner />
    </Suspense>
  );
}
