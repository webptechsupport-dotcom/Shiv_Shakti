import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Cancellation & Refund Policy (Draft)",
};

export default function CancellationRefundPage() {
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
              Draft Policy Template — Subject to Client Approval
            </span>
            <h1 className="mt-3 font-heading text-3xl font-extrabold text-navy">
              Cancellation and Refund Policy (Draft)
            </h1>
          </div>

          <section className="space-y-2 text-sm leading-relaxed text-ink-muted">
            <h2 className="font-heading text-lg font-bold text-navy">
              1. Demonstration Cancellation Flow
            </h2>
            <p>
              In this POC, users can cancel upcoming demonstration bookings from
              the{" "}
              <Link href="/my-bookings" className="font-bold text-saffron underline">
                My Bookings
              </Link>{" "}
              page. Confirming cancellation updates the status to Cancelled and
              displays a simulated refund status.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-ink-muted">
            <h2 className="font-heading text-lg font-bold text-navy">
              2. Sample Refund Slab Structure (Draft Placeholder)
            </h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>24+ hours prior to departure: 90% simulated refund preview.</li>
              <li>12 to 24 hours prior to departure: 65% simulated refund preview.</li>
              <li>Under 12 hours prior to departure: Non-refundable preview.</li>
            </ul>
            <p className="pt-1 text-xs italic">
              All percentage slabs and timelines above are illustrative drafts
              awaiting official client confirmation.
            </p>
          </section>
        </article>
      </div>
    </div>
  );
}
