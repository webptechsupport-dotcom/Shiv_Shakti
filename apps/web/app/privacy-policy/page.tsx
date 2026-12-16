import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Privacy Policy (Draft)",
};

export default function PrivacyPolicyPage() {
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
              Privacy Policy (Draft)
            </h1>
          </div>

          <section className="space-y-2 text-sm leading-relaxed text-ink-muted">
            <h2 className="font-heading text-lg font-bold text-navy">
              1. Local Browser Storage in This POC
            </h2>
            <p>
              This Proof of Concept operates purely on the frontend without a
              backend database. Demonstration bookings and recent searches are
              stored locally in your browser&apos;s `localStorage` so booking
              history persists across refreshes.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-ink-muted">
            <h2 className="font-heading text-lg font-bold text-navy">
              2. No Real Financial or Password Storage
            </h2>
            <p>
              This application never collects real credit/debit card numbers,
              banking credentials, or UPI PINs, and demo login/register flows do
              not store passwords in local storage.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-ink-muted">
            <h2 className="font-heading text-lg font-bold text-navy">
              3. Production Data Handling (Draft Placeholder)
            </h2>
            <p>
              Formal privacy disclosures covering booking records, analytics,
              and retention will be finalized by the client prior to production
              release.
            </p>
          </section>
        </article>
      </div>
    </div>
  );
}
