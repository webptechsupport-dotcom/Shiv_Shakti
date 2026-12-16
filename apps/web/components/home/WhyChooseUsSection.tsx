"use client";

import { motion } from "framer-motion";
import {
  Armchair,
  BadgeIndianRupee,
  Headphones,
  MapPinned,
  MousePointerClick,
  ShieldCheck,
} from "lucide-react";

const PILLARS = [
  {
    icon: Armchair,
    title: "Comfortable Journeys",
    description:
      "Spacious cabin layouts, reclining seats, and thoughtfully planned overnight routes designed for relaxed highway and hill travel.",
  },
  {
    icon: MousePointerClick,
    title: "Easy Online Booking",
    description:
      "Clean route discovery, interactive seat maps, and streamlined checkout steps from search to digital ticket.",
  },
  {
    icon: BadgeIndianRupee,
    title: "Transparent Pricing",
    description:
      "Clear seat-by-seat fare breakdowns, demonstration tax summaries, and upfront cancellation previews with no hidden surprises.",
  },
  {
    icon: MapPinned,
    title: "Convenient Boarding Points",
    description:
      "Well-defined pickup and drop locations with landmark guidance and scheduled timings across major hubs.",
  },
  {
    icon: ShieldCheck,
    title: "Professional Travel Experience",
    description:
      "Consistent visual standards, clear boarding passes, and structured route scheduling built around passenger trust.",
  },
  {
    icon: Headphones,
    title: "Customer Assistance",
    description:
      "Dedicated support channels and self-service booking management for schedule queries, cancellations, and ticket retrieval.",
  },
];

export function WhyChooseUsSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
        {/* Left Visual */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="relative lg:col-span-5"
        >
          <div className="relative overflow-hidden rounded-3xl shadow-floating">
            <img
              src="/images/fleet-interior.jpg"
              alt="Shiv Shakti Travels modern coach interior cabin"
              loading="lazy"
              className="h-[420px] w-full object-cover sm:h-[520px]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy/85 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 rounded-2xl border border-white/15 bg-navy/80 p-5 backdrop-blur-md text-white">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-saffron-light">
                Our Guiding Promise
              </p>
              <p className="mt-1 font-heading text-xl font-extrabold">
                Every Journey Begins With Trust.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Right Pillars */}
        <div className="space-y-8 lg:col-span-7">
          <div className="space-y-3">
            <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-saffron">
              Why Choose Shiv Shakti Travels
            </span>
            <h2 className="font-heading text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
              Crafted Around Clarity, Comfort, and Peace of Mind
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {PILLARS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.06 }}
                  className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
                >
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-saffron-soft text-saffron">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-heading text-base font-bold text-navy">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-muted sm:text-sm">
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
