"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Bus, Clock } from "lucide-react";
import { POPULAR_ROUTES } from "@/data";
import { formatINR, getTodayISO } from "@/lib/utils";

export function PopularRoutesSection() {
  const routes = POPULAR_ROUTES.slice(0, 6);
  const today = getTodayISO();

  return (
    <section className="border-y border-slate-200/70 bg-white py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="space-y-3">
            <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-saffron">
              Signature Corridors
            </span>
            <h2 className="font-heading text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
              Popular Routes Across the Hills
            </h2>
          </div>
          <Link
            href="/routes"
            className="inline-flex items-center gap-2 text-sm font-bold text-navy hover:text-saffron transition-colors"
          >
            <span>Explore All Routes</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {routes.map((route, idx) => (
            <motion.div
              key={route.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: idx * 0.05 }}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/85 bg-canvas p-6 transition-all duration-300 hover:border-saffron/40 hover:bg-white hover:shadow-editorial"
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-navy/5 px-3 py-1 text-[11px] font-bold text-navy">
                    <Bus className="h-3.5 w-3.5 text-saffron" />
                    {route.featuredBusCategory}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted tabular-nums">
                    <Clock className="h-3.5 w-3.5" />
                    {route.duration}
                  </span>
                </div>

                {/* Route Connection Visual */}
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-heading text-lg font-extrabold text-navy">
                      {route.originName}
                    </p>
                    <p className="text-[11px] text-ink-muted">Departure</p>
                  </div>

                  <div className="relative flex flex-1 items-center justify-center px-2">
                    <span className="h-2.5 w-2.5 rounded-full border-2 border-saffron bg-white shrink-0" />
                    <div className="mx-1 h-0.5 flex-1 border-b-2 border-dashed border-slate-300 group-hover:border-saffron/60 transition-colors" />
                    <ArrowRight className="h-4 w-4 text-saffron shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                  </div>

                  <div className="text-right">
                    <p className="font-heading text-lg font-extrabold text-navy">
                      {route.destinationName}
                    </p>
                    <p className="text-[11px] text-ink-muted">Destination</p>
                  </div>
                </div>

                <p className="text-xs text-ink-muted">
                  Via {route.highlights.join(" • ")} • {route.distanceKm} km (Demo)
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-200/70 pt-4">
                <div>
                  <span className="block text-[11px] font-medium text-ink-muted">
                    Starting Fare (Demo)
                  </span>
                  <span className="font-heading text-xl font-extrabold text-navy tabular-nums">
                    {formatINR(route.startingFare)}
                  </span>
                </div>
                <Link
                  href={`/search?from=${route.originId}&to=${route.destinationId}&date=${today}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-navy px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-saffron"
                >
                  <span>Book Now</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
