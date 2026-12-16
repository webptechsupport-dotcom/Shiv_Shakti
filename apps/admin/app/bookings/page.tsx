"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatPaiseToINR } from "@shiv-shakti/config";
import { Search } from "lucide-react";
import { adminApi, clearAdminSession, getAdminAccessToken, isAuthError } from "@/lib/api";

export default function AdminBookingsPage() {
  const router = useRouter();
  const [pnrQuery, setPnrQuery] = useState("");
  const [rows, setRows] = useState<
    Array<{
      id: string;
      pnr: string;
      status: string;
      paymentStatus: string;
      refundStatus: string;
      totalFarePaise: number;
      createdAt: string;
    }>
  >([]);
  const [note, setNote] = useState<string | null>(null);
  const [needsAuth, setNeedsAuth] = useState(false);

  useEffect(() => {
    if (!getAdminAccessToken()) {
      router.replace("/login");
      return;
    }
    adminApi
      .listAdminBookings()
      .then((data) => setRows(data))
      .catch((err) => {
        if (isAuthError(err)) {
          clearAdminSession();
          setNeedsAuth(true);
          setNote("Admin sign-in is required to inspect live PostgreSQL bookings.");
          router.replace("/login");
          return;
        }
        setNote(
          err instanceof Error
            ? err.message
            : "Connect running NestJS API + Admin session to inspect live PostgreSQL bookings."
        );
      });
  }, [router]);

  const filtered = rows.filter((r) =>
    r.pnr.toLowerCase().includes(pnrQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">
          Bookings, Manifest &amp; Refunds
        </h1>
        <p className="text-xs text-ink-muted">
          Search by PNR, inspect passenger manifests, and process pending
          refunds via `/api/v1/admin/bookings`.
        </p>
      </div>

      {note && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          <span>{note}</span>
          {needsAuth && (
            <Link
              href="/login"
              className="rounded-lg bg-saffron px-3 py-1.5 font-bold text-white hover:bg-saffron-hover"
            >
              Sign In Now
            </Link>
          )}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex items-center gap-2 max-w-sm rounded-xl border border-slate-200 px-3 py-2">
          <Search className="h-4 w-4 text-ink-muted" />
          <input
            value={pnrQuery}
            onChange={(e) => setPnrQuery(e.target.value)}
            placeholder="Search by PNR..."
            className="w-full text-sm focus:outline-none"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-ink-muted">
              <tr>
                <th className="px-4 py-3">PNR</th>
                <th className="px-4 py-3">Booking Status</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Refund</th>
                <th className="px-4 py-3">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-xs text-ink-muted">
                    No booking records loaded.
                  </td>
                </tr>
              ) : (
                filtered.map((b) => (
                  <tr key={b.id}>
                    <td className="px-4 py-3 font-bold text-navy">{b.pnr}</td>
                    <td className="px-4 py-3">{b.status}</td>
                    <td className="px-4 py-3">{b.paymentStatus}</td>
                    <td className="px-4 py-3">{b.refundStatus}</td>
                    <td className="px-4 py-3 font-bold">
                      {formatPaiseToINR(b.totalFarePaise)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
