import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Terms & Conditions (Draft)",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-canvas pt-24 pb-20">
      <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-bold text-navy hover:text-saffron"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Home</span>
        </Link>

        <article className="space-y-6 rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-10">
          <div className="border-b border-slate-100 pb-5">
            <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
              Draft Policy Template — Not Legally Binding
            </span>
            <h1 className="mt-3 font-heading text-3xl font-extrabold text-navy">
              Terms and Conditions (Draft)
            </h1>
          </div>

          <section className="space-y-2 text-sm leading-relaxed text-ink-muted">
            <h2 className="font-heading text-lg font-bold text-navy">
              1. Demonstration Purpose
            </h2>
            <p>
              This website is a Proof of Concept (POC) built to demonstrate user
              experience, route discovery, seat selection, and digital ticketing
              for SHIV SHAKTI TRAVELS. All schedules, fares, and tickets are
              demonstration data only.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-ink-muted">
            <h2 className="font-heading text-lg font-bold text-navy">
              2. Boarding &amp; Identification (Draft Placeholder)
            </h2>
            <p>
              Subject to final client approval, commercial deployments typically
              require passengers to carry valid government-issued photo ID and
              arrive prior to scheduled coach departure.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-ink-muted">
            <h2 className="font-heading text-lg font-bold text-navy">
              3. Schedule &amp; Baggage Guidelines (Draft Placeholder)
            </h2>
            <p>
              Final baggage allowances, schedule modification rules, and route
              terms will be reviewed and approved by the client legal team prior
              to production launch.
            </p>
          </section>
        </article>
      </div>
    </div>
  );
}
