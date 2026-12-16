"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, Users } from "lucide-react";
import { AMENITIES_MAP, FLEET_MODELS } from "@/data";
import { AmenityIcon } from "@/components/ui/AmenityIcon";
import { cn } from "@/lib/utils";

export function FleetShowcaseSection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [viewMode, setViewMode] = useState<"exterior" | "interior">("exterior");

  const currentBus = FLEET_MODELS[activeIdx];

  const prev = () => {
    setActiveIdx((i) => (i - 1 + FLEET_MODELS.length) % FLEET_MODELS.length);
  };
  const next = () => {
    setActiveIdx((i) => (i + 1) % FLEET_MODELS.length);
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
      <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-2xl space-y-3">
          <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-saffron">
            Our Signature Fleet (Demonstration Coaches)
          </span>
          <h2 className="font-heading text-3xl font-extrabold tracking-tight text-navy sm:text-4xl lg:text-[2.65rem]">
            Designed for the Journey. Built for Comfort.
          </h2>
        </div>

        {/* Carousel Navigation Controls */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-ink-muted tabular-nums">
            0{activeIdx + 1} / 0{FLEET_MODELS.length}
          </span>
          <button
            type="button"
            onClick={prev}
            aria-label="Previous bus model"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-navy hover:border-saffron hover:text-saffron transition-colors"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next bus model"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-navy hover:border-saffron hover:text-saffron transition-colors"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Category Selector Tabs */}
      <div className="mb-8 flex flex-wrap gap-2">
        {FLEET_MODELS.map((bus, idx) => (
          <button
            key={bus.id}
            type="button"
            onClick={() => setActiveIdx(idx)}
            className={cn(
              "rounded-xl px-4 py-2.5 text-xs font-bold transition-all sm:text-sm",
              idx === activeIdx
                ? "bg-navy text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-600 hover:border-navy hover:text-navy"
            )}
          >
            {bus.category}
          </button>
        ))}
      </div>

      {/* Automotive Showcase Panel */}
      <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-navy text-white shadow-floating">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Image Showcase */}
          <div className="relative min-h-[300px] sm:min-h-[380px] lg:col-span-7 lg:min-h-[460px] overflow-hidden bg-navy-950">
            <AnimatePresence mode="wait">
              <motion.img
                key={`${currentBus.id}-${viewMode}`}
                src={
                  viewMode === "exterior"
                    ? currentBus.exteriorImage
                    : currentBus.interiorImage
                }
                alt={`${currentBus.name} — ${viewMode} view`}
                initial={{ opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45 }}
                className="h-full w-full object-cover"
              />
            </AnimatePresence>
            <div className="absolute inset-0 bg-gradient-to-t from-navy/85 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-navy/60" />

            {/* Exterior / Interior Switcher */}
            <div className="absolute bottom-5 left-5 flex items-center gap-2 rounded-full border border-white/15 bg-navy/80 p-1 backdrop-blur-md">
              <button
                type="button"
                onClick={() => setViewMode("exterior")}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors",
                  viewMode === "exterior"
                    ? "bg-saffron text-white"
                    : "text-slate-300 hover:text-white"
                )}
              >
                Exterior
              </button>
              <button
                type="button"
                onClick={() => setViewMode("interior")}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors",
                  viewMode === "interior"
                    ? "bg-saffron text-white"
                    : "text-slate-300 hover:text-white"
                )}
              >
                Cabin Interior
              </button>
            </div>
          </div>

          {/* Specifications & CTA */}
          <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-5">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-saffron/15 px-3 py-1 text-xs font-bold text-saffron-light border border-saffron/30">
                  {currentBus.category}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                  <Users className="h-4 w-4 text-saffron-light" />
                  {currentBus.seatingCapacity} Seats / Berths
                </span>
              </div>

              <h3 className="font-heading text-2xl font-extrabold text-white sm:text-3xl">
                {currentBus.name}
              </h3>

              <p className="text-sm leading-relaxed text-slate-300">
                {currentBus.shortDescription}
              </p>

              {/* Spec Highlights */}
              <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-white/10 bg-navy-800/70 p-4 text-xs">
                <div className="flex justify-between gap-4">
                  <span className="text-slate-400">Configuration</span>
                  <span className="font-semibold text-white text-right">
                    {currentBus.specs.configuration}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-400">Suspension</span>
                  <span className="font-semibold text-white text-right">
                    {currentBus.specs.suspension}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-400">Climate</span>
                  <span className="font-semibold text-white text-right">
                    {currentBus.specs.climate}
                  </span>
                </div>
              </div>

              {/* Configurable Amenities */}
              <div>
                <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Sample Coach Amenities
                </p>
                <div className="flex flex-wrap gap-2">
                  {currentBus.amenities.slice(0, 6).map((aId) => {
                    const amenity = AMENITIES_MAP[aId];
                    if (!amenity) return null;
                    return (
                      <span
                        key={aId}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-slate-200"
                      >
                        <AmenityIcon id={aId} className="h-3.5 w-3.5 text-saffron-light" />
                        {amenity.label}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3 pt-4 border-t border-white/10">
              <Link
                href={`/fleet#${currentBus.id}`}
                className="inline-flex items-center gap-2 rounded-xl bg-saffron px-5 py-3 text-sm font-bold text-white hover:bg-saffron-hover transition-colors"
              >
                <span>Explore Bus</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/search"
                className="inline-flex items-center rounded-xl border border-white/20 px-4 py-3 text-sm font-semibold text-white hover:border-saffron-light hover:text-saffron-light transition-colors"
              >
                Check Schedules
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
