"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatPaiseToINR } from "@shiv-shakti/config";
import type { AdminDashboardMetricsDto } from "@shiv-shakti/types";
import { adminApi, clearAdminSession, getAdminAccessToken, isAuthError } from "@/lib/api";
import {
  Bus,
  Calendar,
  IndianRupee,
  RefreshCw,
  Ticket,
  TrendingUp,
} from "lucide-react";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [metrics, setMetrics] = useState<AdminDashboardMetricsDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [needsAuth, setNeedsAuth] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    setNeedsAuth(false);
    try {
      const data = await adminApi.getAdminDashboard();
      setMetrics(data);
    } catch (e) {
      if (isAuthError(e)) {
        clearAdminSession();
        setNeedsAuth(true);
        setError("Admin sign-in is required to view live dashboard metrics.");
        router.replace("/login");
        return;
      }
      setError(
        e instanceof Error
          ? e.message
          : "Unable to reach /api/v1/admin/dashboard. Sign in as an Admin user when API is running."
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (!getAdminAccessToken()) {
      router.replace("/login");
      return;
    }
    load();
  }, [load, router]);

  const kpis = metrics
    ? [
        { label: "Total Bookings", value: String(metrics.totalBookings), icon: Ticket },
        { label: "Today's Bookings", value: String(metrics.todaysBookings), icon: Calendar },
        {
          label: "Total Revenue",
          value: formatPaiseToINR(metrics.totalRevenuePaise),
          icon: IndianRupee,
        },
        {
          label: "Active / Available Buses",
          value: `${metrics.activeBuses} / ${metrics.availableBuses}`,
          icon: Bus,
        },
        {
          label: "Occupancy %",
          value: `${metrics.occupancyPercentage}%`,
          icon: TrendingUp,
        },
        {
          label: "Upcoming / Cancelled / Refunds",
          value: `${metrics.upcomingJourneys} / ${metrics.cancelledBookings} / ${metrics.pendingRefunds}`,
          icon: RefreshCw,
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy">
            Operations Overview
          </h1>
          <p className="text-xs text-ink-muted">
            Live metrics calculated directly from PostgreSQL backend records.
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          className="inline-flex items-center gap-2 rounded-xl bg-navy px-4 py-2 text-xs font-bold text-white hover:bg-navy-800"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh Metrics</span>
        </button>
      </div>

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          <div>
            <strong>Backend Connection Notice:</strong> {error}
          </div>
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

      {metrics && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {kpis.map((k) => {
              const Icon = k.icon;
              return (
                <div
                  key={k.label}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-ink-muted">
                      {k.label}
                    </span>
                    <Icon className="h-4 w-4 text-saffron" />
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-navy tabular-nums">
                    {k.value}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-sm font-bold text-navy">
                Booking &amp; Revenue Trends
              </h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={metrics.bookingTrends}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="date" fontSize={11} />
                    <YAxis fontSize={11} />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="bookings"
                      stroke="#2563EB"
                      fill="#2563EB"
                      fillOpacity={0.15}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-sm font-bold text-navy">
                Popular Routes by Bookings
              </h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={metrics.popularRoutes}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="routeName" fontSize={10} />
                    <YAxis fontSize={11} />
                    <Tooltip />
                    <Bar dataKey="bookings" fill="#F97316" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
