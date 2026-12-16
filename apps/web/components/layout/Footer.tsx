import Link from "next/link";
import { Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { COMPANY_INFO, POPULAR_ROUTES } from "@/data";
import { Logo } from "./Logo";

export function Footer() {
  const quickRoutes = POPULAR_ROUTES.slice(0, 6);

  return (
    <footer className="bg-navy text-white no-print">
      <div className="mx-auto max-w-7xl px-4 pt-16 pb-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 border-b border-white/10 pb-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="space-y-5 lg:col-span-4">
            <Logo variant="light" />
            <p className="max-w-sm text-sm leading-relaxed text-slate-300">
              {COMPANY_INFO.shortDescription}
            </p>
            <div className="rounded-xl border border-white/10 bg-navy-800/70 p-3.5 text-xs leading-relaxed text-slate-300">
              <span className="inline-flex items-center gap-1.5 font-semibold text-saffron-light">
                <ShieldCheck className="h-3.5 w-3.5" />
                Client Demonstration POC
              </span>
              <p className="mt-1 text-slate-400">{COMPANY_INFO.pocNotice}</p>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4 lg:col-span-2">
            <h3 className="font-heading text-xs font-bold uppercase tracking-widest text-saffron-light">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <Link href="/" className="hover:text-saffron transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/search" className="hover:text-saffron transition-colors">
                  Book Tickets
                </Link>
              </li>
              <li>
                <Link href="/fleet" className="hover:text-saffron transition-colors">
                  Our Fleet
                </Link>
              </li>
              <li>
                <Link href="/routes" className="hover:text-saffron transition-colors">
                  Popular Routes
                </Link>
              </li>
              <li>
                <Link href="/my-bookings" className="hover:text-saffron transition-colors">
                  My Bookings
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-saffron transition-colors">
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Popular Routes */}
          <div className="space-y-4 lg:col-span-3">
            <h3 className="font-heading text-xs font-bold uppercase tracking-widest text-saffron-light">
              Popular Routes (Demo)
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              {quickRoutes.map((r) => (
                <li key={r.id}>
                  <Link
                    href={`/search?from=${r.originId}&to=${r.destinationId}`}
                    className="inline-flex items-center gap-1.5 hover:text-saffron transition-colors"
                  >
                    <span>
                      {r.originName} → {r.destinationName}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Support & Contact Placeholders */}
          <div className="space-y-4 lg:col-span-3">
            <h3 className="font-heading text-xs font-bold uppercase tracking-widest text-saffron-light">
              Customer Support
            </h3>
            <ul className="space-y-3 text-xs leading-relaxed text-slate-300">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-saffron" />
                <span>{COMPANY_INFO.supportPhonePlaceholder}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-saffron" />
                <span>{COMPANY_INFO.supportEmailPlaceholder}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-saffron" />
                <span>{COMPANY_INFO.officeAddressPlaceholder}</span>
              </li>
            </ul>
            <div className="pt-1">
              <Link
                href="/contact"
                className="inline-flex items-center rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white hover:border-saffron hover:text-saffron transition-colors"
              >
                Visit Support Desk →
              </Link>
            </div>
            {/* Social Media Links */}
            <div className="flex items-center gap-2.5 pt-2">
              {["Instagram", "Facebook", "X", "YouTube"].map((social) => (
                <Link
                  key={social}
                  href="/contact"
                  aria-label={`${social} placeholder link`}
                  className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px] font-medium text-slate-300 hover:border-saffron hover:text-white transition-colors"
                >
                  {social}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="flex flex-col items-center justify-between gap-4 pt-8 text-xs text-slate-400 md:flex-row">
          <p>
            © {new Date().getFullYear()} SHIV SHAKTI TRAVELS — Proof of Concept
            Showcase. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link
              href="/terms-and-conditions"
              className="hover:text-white transition-colors"
            >
              Terms &amp; Conditions (Draft)
            </Link>
            <Link
              href="/privacy-policy"
              className="hover:text-white transition-colors"
            >
              Privacy Policy (Draft)
            </Link>
            <Link
              href="/cancellation-refund-policy"
              className="hover:text-white transition-colors"
            >
              Cancellation &amp; Refund Policy (Draft)
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
