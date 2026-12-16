"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeftRight,
  Calendar,
  Clock,
  MapPin,
  Search,
} from "lucide-react";
import { CITIES } from "@/data";
import { useSearchStore } from "@/store";
import { cn, getOffsetDateISO, getTodayISO } from "@/lib/utils";
import type { City } from "@/types";

interface FloatingSearchWidgetProps {
  initialFrom?: string;
  initialTo?: string;
  initialDate?: string;
  compact?: boolean;
  onSearched?: () => void;
}

export function FloatingSearchWidget({
  initialFrom = "delhi",
  initialTo = "dharamshala",
  initialDate,
  compact = false,
  onSearched,
}: FloatingSearchWidgetProps) {
  const router = useRouter();
  const { recentSearches, addRecentSearch } = useSearchStore();

  const [fromId, setFromId] = useState(initialFrom);
  const [toId, setToId] = useState(initialTo);
  const [date, setDate] = useState(initialDate || getTodayISO());
  const [fromQuery, setFromQuery] = useState(
    CITIES.find((c) => c.id === initialFrom)?.name || "Delhi"
  );
  const [toQuery, setToQuery] = useState(
    CITIES.find((c) => c.id === initialTo)?.name || "Dharamshala"
  );
  const [openDropdown, setOpenDropdown] = useState<"from" | "to" | null>(null);
  const [swapRotation, setSwapRotation] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const todayISO = getTodayISO();
  const tomorrowISO = getOffsetDateISO(1);

  useEffect(() => {
    const f = CITIES.find((c) => c.id === initialFrom);
    const t = CITIES.find((c) => c.id === initialTo);
    if (f) {
      setFromId(f.id);
      setFromQuery(f.name);
    }
    if (t) {
      setToId(t.id);
      setToQuery(t.name);
    }
    if (initialDate) {
      setDate(initialDate);
    }
  }, [initialFrom, initialTo, initialDate]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const filteredCities = (query: string, excludeId?: string) => {
    const q = query.trim().toLowerCase();
    return CITIES.filter((c) => {
      if (excludeId && c.id === excludeId) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.state.toLowerCase().includes(q)
      );
    });
  };

  const selectCity = (field: "from" | "to", city: City) => {
    setErrorMsg(null);
    if (field === "from") {
      if (city.id === toId) {
        setErrorMsg("Departure and destination cities cannot be identical.");
        return;
      }
      setFromId(city.id);
      setFromQuery(city.name);
    } else {
      if (city.id === fromId) {
        setErrorMsg("Departure and destination cities cannot be identical.");
        return;
      }
      setToId(city.id);
      setToQuery(city.name);
    }
    setOpenDropdown(null);
  };

  const handleSwap = () => {
    setErrorMsg(null);
    setSwapRotation((r) => r + 180);
    const prevFromId = fromId;
    const prevFromName = fromQuery;
    setFromId(toId);
    setFromQuery(toQuery);
    setToId(prevFromId);
    setToQuery(prevFromName);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fromId || !toId) {
      setErrorMsg("Please select both departure and destination cities.");
      return;
    }
    if (fromId === toId) {
      setErrorMsg("Departure and destination cities must be different.");
      return;
    }
    if (date < todayISO) {
      setErrorMsg("Journey date cannot be in the past.");
      return;
    }

    const originCity = CITIES.find((c) => c.id === fromId);
    const destCity = CITIES.find((c) => c.id === toId);
    if (originCity && destCity) {
      addRecentSearch({
        fromId: originCity.id,
        toId: destCity.id,
        fromName: originCity.name,
        toName: destCity.name,
        date,
      });
    }

    setOpenDropdown(null);
    onSearched?.();
    router.push(`/search?from=${fromId}&to=${toId}&date=${date}`);
  };

  return (
    <div
      id="booking-widget"
      ref={containerRef}
      className={cn(
        "w-full rounded-2xl border border-slate-200/90 bg-white shadow-floating",
        compact ? "p-4 sm:p-5" : "p-5 sm:p-7"
      )}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:items-stretch">
          {/* From City */}
          <div className="relative lg:col-span-3">
            <label
              htmlFor="search-from-city"
              className="block text-[11px] font-bold uppercase tracking-wider text-ink-muted mb-1.5"
            >
              From
            </label>
            <div className="relative flex items-center rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 focus-within:border-saffron focus-within:bg-white focus-within:ring-2 focus-within:ring-saffron/20 transition-all">
              <MapPin className="mr-2.5 h-4 w-4 shrink-0 text-saffron" />
              <input
                id="search-from-city"
                type="text"
                autoComplete="off"
                value={fromQuery}
                onFocus={() => {
                  setOpenDropdown("from");
                  setFromQuery("");
                }}
                onChange={(e) => {
                  setFromQuery(e.target.value);
                  setOpenDropdown("from");
                }}
                onBlur={() => {
                  const found = CITIES.find((c) => c.id === fromId);
                  if (found && !fromQuery.trim()) setFromQuery(found.name);
                }}
                placeholder="Select departure city"
                className="w-full bg-transparent text-sm font-semibold text-ink placeholder:text-slate-400 focus:outline-none"
              />
            </div>

            <AnimatePresence>
              {openDropdown === "from" && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.16 }}
                  className="absolute left-0 right-0 top-full z-40 mt-2 max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-floating"
                >
                  {filteredCities(fromQuery, toId).map((city) => (
                    <button
                      key={city.id}
                      type="button"
                      onMouseDown={() => selectCity("from", city)}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left hover:bg-saffron-soft transition-colors"
                    >
                      <div className="flex items-center gap-2.5">
                        <MapPin className="h-4 w-4 text-saffron shrink-0" />
                        <div>
                          <p className="text-sm font-semibold text-ink">
                            {city.name}
                          </p>
                          <p className="text-[11px] text-ink-muted">
                            {city.tagline}
                          </p>
                        </div>
                      </div>
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                        {city.code}
                      </span>
                    </button>
                  ))}
                  {filteredCities(fromQuery, toId).length === 0 && (
                    <p className="px-3 py-3 text-xs text-ink-muted">
                      No matching cities found.
                    </p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Swap Button */}
          <div className="flex items-center justify-center lg:col-span-1 lg:pt-5">
            <motion.button
              type="button"
              onClick={handleSwap}
              animate={{ rotate: swapRotation }}
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
              aria-label="Swap departure and destination cities"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-navy shadow-sm hover:border-saffron hover:bg-saffron-soft hover:text-saffron transition-colors"
            >
              <ArrowLeftRight className="h-4 w-4" />
            </motion.button>
          </div>

          {/* To City */}
          <div className="relative lg:col-span-3">
            <label
              htmlFor="search-to-city"
              className="block text-[11px] font-bold uppercase tracking-wider text-ink-muted mb-1.5"
            >
              To
            </label>
            <div className="relative flex items-center rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 focus-within:border-saffron focus-within:bg-white focus-within:ring-2 focus-within:ring-saffron/20 transition-all">
              <MapPin className="mr-2.5 h-4 w-4 shrink-0 text-navy" />
              <input
                id="search-to-city"
                type="text"
                autoComplete="off"
                value={toQuery}
                onFocus={() => {
                  setOpenDropdown("to");
                  setToQuery("");
                }}
                onChange={(e) => {
                  setToQuery(e.target.value);
                  setOpenDropdown("to");
                }}
                onBlur={() => {
                  const found = CITIES.find((c) => c.id === toId);
                  if (found && !toQuery.trim()) setToQuery(found.name);
                }}
                placeholder="Select destination city"
                className="w-full bg-transparent text-sm font-semibold text-ink placeholder:text-slate-400 focus:outline-none"
              />
            </div>

            <AnimatePresence>
              {openDropdown === "to" && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.16 }}
                  className="absolute left-0 right-0 top-full z-40 mt-2 max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-floating"
                >
                  {filteredCities(toQuery, fromId).map((city) => (
                    <button
                      key={city.id}
                      type="button"
                      onMouseDown={() => selectCity("to", city)}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left hover:bg-saffron-soft transition-colors"
                    >
                      <div className="flex items-center gap-2.5">
                        <MapPin className="h-4 w-4 text-navy shrink-0" />
                        <div>
                          <p className="text-sm font-semibold text-ink">
                            {city.name}
                          </p>
                          <p className="text-[11px] text-ink-muted">
                            {city.tagline}
                          </p>
                        </div>
                      </div>
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                        {city.code}
                      </span>
                    </button>
                  ))}
                  {filteredCities(toQuery, fromId).length === 0 && (
                    <p className="px-3 py-3 text-xs text-ink-muted">
                      No matching cities found.
                    </p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Journey Date */}
          <div className="lg:col-span-3">
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="search-journey-date"
                className="text-[11px] font-bold uppercase tracking-wider text-ink-muted"
              >
                Journey Date
              </label>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setDate(todayISO);
                  }}
                  className={cn(
                    "rounded-md px-2 py-0.5 text-[10px] font-bold transition-colors",
                    date === todayISO
                      ? "bg-navy text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  )}
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setDate(tomorrowISO);
                  }}
                  className={cn(
                    "rounded-md px-2 py-0.5 text-[10px] font-bold transition-colors",
                    date === tomorrowISO
                      ? "bg-navy text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  )}
                >
                  Tomorrow
                </button>
              </div>
            </div>
            <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 focus-within:border-saffron focus-within:bg-white focus-within:ring-2 focus-within:ring-saffron/20 transition-all">
              <Calendar className="mr-2.5 h-4 w-4 shrink-0 text-saffron" />
              <input
                id="search-journey-date"
                type="date"
                min={todayISO}
                value={date}
                onChange={(e) => {
                  setErrorMsg(null);
                  setDate(e.target.value);
                }}
                className="w-full bg-transparent text-sm font-semibold text-ink focus:outline-none cursor-pointer"
              />
            </div>
          </div>

          {/* Search CTA */}
          <div className="flex items-end lg:col-span-2">
            <motion.button
              type="submit"
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.985 }}
              className="flex h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-saffron px-5 text-sm font-bold text-white shadow-md hover:bg-saffron-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron focus-visible:ring-offset-2 transition-colors"
            >
              <Search className="h-4 w-4" />
              <span>Search Buses</span>
            </motion.button>
          </div>
        </div>

        {/* Validation Error */}
        <AnimatePresence>
          {errorMsg && (
            <motion.p
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              role="alert"
              className="text-xs font-semibold text-red-600"
            >
              {errorMsg}
            </motion.p>
          )}
        </AnimatePresence>

        {/* Recent Searches */}
        {!compact && recentSearches.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-muted">
              <Clock className="h-3.5 w-3.5" />
              Recent:
            </span>
            {recentSearches.slice(0, 4).map((item) => (
              <button
                key={`${item.fromId}-${item.toId}`}
                type="button"
                onClick={() => {
                  setFromId(item.fromId);
                  setFromQuery(item.fromName);
                  setToId(item.toId);
                  setToQuery(item.toName);
                  const d = item.date && item.date >= todayISO ? item.date : todayISO;
                  setDate(d);
                  router.push(`/search?from=${item.fromId}&to=${item.toId}&date=${d}`);
                }}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-ink hover:border-saffron hover:bg-saffron-soft hover:text-saffron-hover transition-colors"
              >
                {item.fromName} → {item.toName}
              </button>
            ))}
          </div>
        )}
      </form>
    </div>
  );
}
