"use client";

import { motion } from "framer-motion";
import { Armchair, CreditCard, Search, TicketCheck } from "lucide-react";

const BOOKING_STEPS = [
  {
    step: "Step 1",
    title: "Search Your Route",
    description:
      "Pick your departure city, destination, and travel date to browse available schedules.",
    icon: Search,
  },
  {
    step: "Step 2",
    title: "Choose Your Bus and Seat",
    description:
      "Compare coaches, explore upper or lower decks, and select your boarding & dropping points.",
    icon: Armchair,
  },
  {
    step: "Step 3",
    title: "Enter Details and Pay",
    description:
      "Fill in passenger information and complete our interactive demonstration payment step.",
    icon: CreditCard,
  },
  {
    step: "Step 4",
    title: "Receive Your Digital Ticket",
    description:
      "Get an instant PNR, print-ready boarding pass, downloadable PDF, and My Bookings entry.",
    icon: TicketCheck,
  },
];

export function HowBookingWorksSection() {
  return (
    <section className="bg-navy py-20 text-white lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-14 max-w-2xl space-y-3">
          <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-saffron-light">
            How Booking Works
          </span>
          <h2 className="font-heading text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            From Search to Boarding Pass in Four Simple Steps
          </h2>
        </div>

        <div className="relative grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {/* Desktop Connecting Line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-12 right-12 top-11 hidden h-0.5 border-t-2 border-dashed border-white/20 lg:block"
          />

          {BOOKING_STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="relative rounded-2xl border border-white/10 bg-navy-800/80 p-6 backdrop-blur-sm"
              >
                <div className="mb-5 flex items-center justify-between">
                  <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-2xl bg-saffron text-white shadow-md">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-heading text-xs font-bold uppercase tracking-widest text-saffron-light">
                    {item.step}
                  </span>
                </div>
                <h3 className="font-heading text-lg font-bold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {item.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
