"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { AuthUser } from "@shiv-shakti/types";
import { clearAdminSession, getAdminUser } from "@/lib/api";
import {
  BarChart3,
  Bus,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Grid,
  LayoutDashboard,
  Map,
  Menu,
  ShieldCheck,
  Ticket,
  X,
} from "lucide-react";

const LINKS = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/buses", label: "Buses & Fleet", icon: Bus },
  { href: "/seat-layouts", label: "Seat Layout Builder", icon: Grid },
  { href: "/routes", label: "Routes & Stops", icon: Map },
  { href: "/schedules", label: "Schedules & Fares", icon: CalendarClock },
  { href: "/bookings", label: "Bookings & Refunds", icon: Ticket },
  { href: "/reports", label: "Reports & Analytics", icon: BarChart3 },
  { href: "/audit-logs", label: "RBAC & Audit Logs", icon: ShieldCheck },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [adminUser, setAdminUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    setAdminUser(getAdminUser());
  }, [pathname]);

  if (pathname === "/login") {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen bg-canvas">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden md:flex flex-col border-r border-slate-200 bg-navy text-white transition-all duration-200 ${
          collapsed ? "w-20" : "w-64"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          {!collapsed && (
            <span className="font-bold tracking-tight text-sm">
              SHIV SHAKTI <span className="text-saffron">ADMIN</span>
            </span>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-label="Toggle sidebar"
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {LINKS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-saffron text-white font-semibold"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4 text-xs text-slate-400">
          {!collapsed && (
            <div>
              <p className="font-semibold text-white">RBAC Portal</p>
              <Link href="/login" className="text-saffron hover:underline">
                Switch Admin Session
              </Link>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin menu"
              className="rounded-lg p-2 text-navy hover:bg-slate-100 md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-bold text-navy">
              Operations &amp; Management Console
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="rounded-full bg-blue-50 px-3 py-1 font-semibold text-royal">
              API: /api/v1
            </span>
            {adminUser ? (
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline font-semibold text-navy">
                  {adminUser.fullName}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    clearAdminSession();
                    setAdminUser(null);
                    router.replace("/login");
                  }}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-ink hover:bg-slate-50"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="rounded-lg bg-saffron px-3 py-1.5 font-semibold text-white hover:bg-saffron-hover"
              >
                Admin Sign In
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden bg-navy/60">
          <div className="w-64 bg-navy text-white p-4 space-y-2">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <span className="font-bold text-sm">SHIV SHAKTI ADMIN</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-1.5 text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-200 hover:bg-white/10"
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
