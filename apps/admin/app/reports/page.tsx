"use client";

import { Download } from "lucide-react";

export default function AdminReportsPage() {
  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL ||
    (process.env.NODE_ENV === "production"
      ? "/api/v1"
      : "http://localhost:4000/api/v1");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy">
            Reports &amp; Analytics
          </h1>
          <p className="text-xs text-ink-muted">
            Daily, weekly, monthly, route-wise, occupancy, cancellation, and
            refund exports.
          </p>
        </div>
        <a
          href={`${apiUrl}/admin/reports`}
          className="inline-flex items-center gap-2 rounded-xl bg-saffron px-4 py-2.5 text-xs font-bold text-white hover:bg-saffron-hover"
        >
          <Download className="h-4 w-4" />
          <span>Export Bookings CSV</span>
        </a>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[
          {
            title: "Route-wise Revenue Report",
            desc: "Aggregated passenger volume and gross fares per active corridor.",
          },
          {
            title: "Bus Occupancy Report",
            desc: "Seat utilization percentage per vehicle across scheduled trips.",
          },
          {
            title: "Cancellation & Refund Ledger",
            desc: "Cancelled PNRs, applied policy slabs, and refund settlement states.",
          },
        ].map((card) => (
          <div
            key={card.title}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-2"
          >
            <h2 className="font-bold text-navy">{card.title}</h2>
            <p className="text-xs text-ink-muted">{card.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
