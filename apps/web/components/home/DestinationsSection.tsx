"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Mountain } from "lucide-react";
import { DESTINATIONS } from "@/data";
import { cn, formatINR, getTodayISO } from "@/lib/utils";

export function DestinationsSection() {
  const today = getTodayISO();

  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
      <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-2xl space-y-3">
          <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-saffron">
            Destination Discovery (Demo Network)
          </span>
          <h2 className="font-heading text-3xl font-extrabold tracking-tight text-navy sm:text-4xl lg:text-[2.65rem]">
            Where Will Your Next Journey Take You?
          </h2>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-ink-muted sm:text-base">
          Explore curated Himalayan valleys, heritage capitals, and mountain
          gateways. Fares and durations shown are demonstration routes.
        </p>
      </div>

      {/* Editorial Asymmetric Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {DESTINATIONS.map((dest, idx) => {
          const isWide = idx === 0 || idx === 5;
          const searchHref = `/search?from=${dest.defaultOriginId}&to=${dest.cityId}&date=${today}`;

          return (
            <motion.div
              key={dest.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, delay: Math.min(idx * 0.06, 0.35) }}
              className={cn(
                "group relative overflow-hidden rounded-2xl bg-navy shadow-editorial",
                isWide ? "sm:col-span-2 h-[340px] sm:h-[380px]" : "h-[340px] sm:h-[380px]"
              )}
            >
              <Link href={searchHref} className="block h-full w-full">
                <img
                  src={dest.image}
                  alt={`${dest.name}, ${dest.state}`}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/95 via-navy/40 to-transparent transition-opacity duration-300" />

                <div className="absolute inset-x-0 top-0 flex items-center justify-between p-5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-navy/65 px-3 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-md border border-white/10">
                    <Mountain className="h-3 w-3 text-saffron-light" />
                    {dest.altitude ? dest.altitude : dest.state}
                  </span>
                  <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-navy shadow-sm tabular-nums">
                    From {formatINR(dest.startingFare)}
                  </span>
                </div>

                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-saffron-light">
                    {dest.tagline}
                  </p>
                  <h3 className="mt-1 font-heading text-2xl font-extrabold text-white">
                    {dest.name}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-200 sm:text-sm">
                    {dest.description}
                  </p>
                  <div className="mt-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white group-hover:text-saffron-light transition-colors">
                    <span>Explore Routes</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" />
                  </div>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
