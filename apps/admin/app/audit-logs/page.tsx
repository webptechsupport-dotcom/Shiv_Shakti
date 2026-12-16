"use client";

import { ShieldCheck } from "lucide-react";

const ROLES = [
  {
    role: "Super Admin",
    scope: "Full platform, RBAC configuration, settings, audit logs",
  },
  {
    role: "Operations Manager",
    scope: "Buses, visual seat layouts, routes, stops, schedules",
  },
  {
    role: "Booking Manager",
    scope: "Bookings, passenger manifests, manual booking operations",
  },
  {
    role: "Finance Manager",
    scope: "Fare rules, payment reconciliation, refunds, financial reports",
  },
  {
    role: "Support Executive",
    scope: "Customer support tickets, booking lookup",
  },
];

export default function AdminAuditLogsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">
          RBAC Roles &amp; Audit Trail
        </h1>
        <p className="text-xs text-ink-muted">
          Role-based access permissions and immutable administrative audit log
          monitoring (`/api/v1/admin/audit-logs`).
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {ROLES.map((r) => (
          <div
            key={r.role}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-2"
          >
            <div className="flex items-center gap-2 text-navy font-bold text-sm">
              <ShieldCheck className="h-4 w-4 text-saffron" />
              <span>{r.role}</span>
            </div>
            <p className="text-xs text-ink-muted">{r.scope}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
