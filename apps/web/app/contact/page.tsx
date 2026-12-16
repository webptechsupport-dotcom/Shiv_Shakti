"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import { COMPANY_INFO } from "@/data";
import { FaqSection } from "@/components/home/FaqSection";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const contactSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name."),
  email: z.string().trim().email("Please enter a valid email address."),
  mobile: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number."),
  subject: z.string().trim().min(3, "Please enter a subject."),
  message: z
    .string()
    .trim()
    .min(10, "Please include at least 10 characters in your message."),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [whatsappModalOpen, setWhatsappModalOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = () => {
    setSubmitted(true);
    reset();
  };

  return (
    <div className="min-h-screen bg-canvas pt-24 pb-20">
      <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-navy p-8 text-white sm:p-12">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-saffron-light">
            Customer Assistance (Demo Placeholders)
          </span>
          <h1 className="mt-2 font-heading text-3xl font-extrabold sm:text-5xl">
            Contact &amp; Support
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-slate-300 sm:text-base">
            Have questions about routes, schedules, or this POC? Send a
            demonstration inquiry below. Official company phone numbers and
            addresses are shown as configurable placeholders.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Contact Form */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
            <h2 className="font-heading text-xl font-extrabold text-navy">
              Send a Demonstration Message
            </h2>
            <p className="mt-1 text-xs text-ink-muted">
              Simulated contact form — no external message or email is
              transmitted.
            </p>

            {submitted && (
              <div
                role="status"
                className="mt-5 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs sm:text-sm text-emerald-900"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <p className="font-bold">
                    Simulated Submission Complete (Demo Only)
                  </p>
                  <p className="mt-0.5 text-emerald-800">
                    Your inquiry passed validation and displayed this preview
                    confirmation. No real message was sent.
                  </p>
                </div>
              </div>
            )}

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="mt-6 space-y-4"
              noValidate
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-1.5 block text-xs font-bold text-ink"
                  >
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <Input
                    id="contact-name"
                    placeholder="Your full name"
                    {...register("fullName")}
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.fullName.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-mobile"
                    className="mb-1.5 block text-xs font-bold text-ink"
                  >
                    Mobile Number <span className="text-red-500">*</span>
                  </label>
                  <Input
                    id="contact-mobile"
                    type="tel"
                    placeholder="10-digit mobile number"
                    {...register("mobile")}
                  />
                  {errors.mobile && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.mobile.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-1.5 block text-xs font-bold text-ink"
                  >
                    Email <span className="text-red-500">*</span>
                  </label>
                  <Input
                    id="contact-email"
                    type="email"
                    placeholder="name@example.com"
                    {...register("email")}
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="mb-1.5 block text-xs font-bold text-ink"
                  >
                    Subject <span className="text-red-500">*</span>
                  </label>
                  <Input
                    id="contact-subject"
                    placeholder="e.g. Route inquiry or feedback"
                    {...register("subject")}
                  />
                  {errors.subject && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.subject.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-xs font-bold text-ink"
                >
                  Message <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  placeholder="Write your message here..."
                  {...register("message")}
                  className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-sm text-ink placeholder:text-slate-400 focus:border-saffron focus:outline-none focus:ring-2 focus:ring-saffron"
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.message.message}
                  </p>
                )}
              </div>

              <Button type="submit" size="lg">
                <Send className="h-4 w-4" />
                <span>Simulate Support Request</span>
              </Button>
            </form>
          </div>

          {/* Support & Office Placeholders */}
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
              <h2 className="font-heading text-lg font-extrabold text-navy">
                Support Desk Placeholders
              </h2>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-saffron" />
                  <div>
                    <p className="font-bold text-navy">Helpline Number</p>
                    <p className="text-xs text-ink-muted">
                      {COMPANY_INFO.supportPhonePlaceholder}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-saffron" />
                  <div>
                    <p className="font-bold text-navy">Support Email</p>
                    <p className="text-xs text-ink-muted">
                      {COMPANY_INFO.supportEmailPlaceholder}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-saffron" />
                  <div>
                    <p className="font-bold text-navy">Support Hours</p>
                    <p className="text-xs text-ink-muted">
                      {COMPANY_INFO.supportHoursPlaceholder}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-navy">
                <MapPin className="h-5 w-5 text-saffron" />
                <h2 className="font-heading text-lg font-extrabold">
                  Office Location (Placeholder)
                </h2>
              </div>
              <p className="text-xs leading-relaxed text-ink-muted sm:text-sm">
                {COMPANY_INFO.officeAddressPlaceholder}
              </p>
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-xs text-ink-muted">
                Verified office address &amp; map pin will be embedded once
                final client branch coordinates are provided.
              </div>
            </div>
          </div>
        </div>
      </div>

      <FaqSection />

      {/* Floating WhatsApp Support Preview Button (no invented phone number) */}
      <button
        type="button"
        onClick={() => setWhatsappModalOpen(true)}
        aria-label="WhatsApp Support Preview"
        className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-3 text-xs font-bold text-white shadow-floating hover:bg-emerald-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="hidden sm:inline">WhatsApp Support</span>
      </button>

      <Dialog open={whatsappModalOpen} onOpenChange={setWhatsappModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>WhatsApp Support Preview</DialogTitle>
            <DialogDescription>
              Client Configuration Required
            </DialogDescription>
          </DialogHeader>
          <p className="text-sm leading-relaxed text-ink-muted">
            {COMPANY_INFO.whatsappPlaceholderNote}
          </p>
          <div className="flex justify-end">
            <Button type="button" onClick={() => setWhatsappModalOpen(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
