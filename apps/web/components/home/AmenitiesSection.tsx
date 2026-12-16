"use client";

import { motion } from "framer-motion";
import { AMENITIES } from "@/data";
import { AmenityIcon } from "@/components/ui/AmenityIcon";

export function AmenitiesSection() {
  return (
    <section className="border-y border-slate-200/70 bg-white py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl space-y-3">
            <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-saffron">
              Onboard Comfort
            </span>
            <h2 className="font-heading text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
              Amenities Tailored to Every Coach
            </h2>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-ink-muted sm:text-sm">
            Demonstration amenities shown below are configurable per bus
            category and schedule, depending on the selected coach service.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {AMENITIES.map((amenity, idx) => (
            <motion.div
              key={amenity.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: idx * 0.04 }}
              className="group rounded-2xl border border-slate-200/80 bg-canvas p-5 transition-all duration-300 hover:border-saffron/40 hover:bg-white hover:shadow-editorial"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-saffron-light transition-colors group-hover:bg-saffron group-hover:text-white">
                <AmenityIcon id={amenity.id} className="h-5 w-5" />
              </div>
              <h3 className="font-heading text-base font-bold text-navy">
                {amenity.label}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                {amenity.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
