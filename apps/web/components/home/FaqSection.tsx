"use client";

import { useState } from "react";
import { FAQS } from "@/data";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  "All",
  "Booking",
  "Seats & Boarding",
  "Payments & Refunds",
  "Travel Support",
] as const;

export function FaqSection() {
  const [selectedCategory, setSelectedCategory] =
    useState<(typeof CATEGORIES)[number]>("All");

  const visibleFaqs =
    selectedCategory === "All"
      ? FAQS
      : FAQS.filter((f) => f.category === selectedCategory);

  return (
    <section className="mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
      <div className="mb-10 text-center space-y-3">
        <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-saffron">
          Frequently Asked Questions
        </span>
        <h2 className="font-heading text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
          Everything You Need to Know
        </h2>
        <p className="mx-auto max-w-xl text-sm text-ink-muted">
          Answers marked as Draft Policy represent demonstration guidelines
          subject to final client confirmation.
        </p>
      </div>

      {/* Category Filter */}
      <div className="mb-8 flex flex-wrap justify-center gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={cn(
              "rounded-full px-4 py-2 text-xs font-bold transition-colors",
              selectedCategory === cat
                ? "bg-navy text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:border-navy hover:text-navy"
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      <Accordion type="single" collapsible className="space-y-3">
        {visibleFaqs.map((faq) => (
          <AccordionItem key={faq.id} value={faq.id}>
            <AccordionTrigger>
              <span className="flex flex-wrap items-center gap-2 pr-2">
                <span>{faq.question}</span>
                {faq.isDraftPolicy && (
                  <Badge variant="amber" className="text-[10px]">
                    Draft Policy
                  </Badge>
                )}
              </span>
            </AccordionTrigger>
            <AccordionContent>{faq.answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
