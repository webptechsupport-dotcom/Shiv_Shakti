"use client";

import { Check } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const STEPS = [
  { id: 1, label: "Seat Selection" },
  { id: 2, label: "Passenger Details" },
  { id: 3, label: "Payment" },
  { id: 4, label: "Confirmation" },
];

interface BookingProgressProps {
  currentStep: 1 | 2 | 3 | 4;
}

export function BookingProgress({ currentStep }: BookingProgressProps) {
  return (
    <div className="w-full rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:px-6 sm:py-5">
      <div className="flex items-center justify-between gap-2">
        {STEPS.map((step, index) => {
          const isCompleted = step.id < currentStep;
          const isActive = step.id === currentStep;

          return (
            <div key={step.id} className="flex flex-1 items-center">
              <div className="flex items-center gap-2.5">
                <motion.div
                  initial={false}
                  animate={{
                    scale: isActive ? 1.05 : 1,
                  }}
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors",
                    isCompleted
                      ? "bg-emerald-600 text-white"
                      : isActive
                      ? "bg-saffron text-white ring-4 ring-saffron/20"
                      : "bg-slate-100 text-slate-500"
                  )}
                >
                  {isCompleted ? <Check className="h-4 w-4" /> : step.id}
                </motion.div>
                <span
                  className={cn(
                    "hidden text-xs font-semibold sm:inline-block md:text-sm",
                    isActive
                      ? "text-navy font-bold"
                      : isCompleted
                      ? "text-emerald-700"
                      : "text-slate-400"
                  )}
                >
                  {step.label}
                </span>
              </div>

              {index < STEPS.length - 1 && (
                <div className="mx-2 h-0.5 flex-1 rounded-full bg-slate-200 overflow-hidden sm:mx-4">
                  <motion.div
                    initial={{ width: "0%" }}
                    animate={{
                      width: step.id < currentStep ? "100%" : "0%",
                    }}
                    transition={{ duration: 0.4 }}
                    className="h-full bg-emerald-600"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
