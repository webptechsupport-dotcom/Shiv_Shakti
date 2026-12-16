"use client";

import { useState } from "react";
import { CalendarClock, Plus } from "lucide-react";

interface ScheduleRow {
  id: string;
  routeName: string;
  busReg: string;
  departureIst: string;
  baseFareInr: number;
  overnight: boolean;
  active: boolean;
}

export default function AdminSchedulesPage() {
  const [schedules, setSchedules] = useState<ScheduleRow[]>([
    {
      id: "s1",
      routeName: "Delhi → Dharamshala (Demo)",
      busReg: "HP-01-SS-9601",
      departureIst: "20:30",
      baseFareInr: 1499,
      overnight: true,
      active: true,
    },
    {
      id: "s2",
      routeName: "Chandigarh → Manali (Demo)",
      busReg: "HP-01-SS-7204",
      departureIst: "22:00",
      baseFareInr: 1299,
      overnight: true,
      active: true,
    },
  ]);

  const [routeName, setRouteName] = useState("Delhi → Shimla");
  const [busReg, setBusReg] = useState("HP-01-SS-9601");
  const [dep, setDep] = useState("21:15");
  const [fare, setFare] = useState(1199);
  const [conflictErr, setConflictErr] = useState<string | null>(null);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const conflict = schedules.some(
      (s) => s.busReg === busReg && s.departureIst === dep && s.active
    );
    if (conflict) {
      setConflictErr(
        `Bus ${busReg} already has an active schedule departing at ${dep} IST.`
      );
      return;
    }
    setConflictErr(null);
    setSchedules((prev) => [
      {
        id: `s-${Date.now()}`,
        routeName,
        busReg,
        departureIst: dep,
        baseFareInr: fare,
        overnight: Number(dep.split(":")[0]) >= 18,
        active: true,
      },
      ...prev,
    ]);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">
          Schedules &amp; Fare Rules
        </h1>
        <p className="text-xs text-ink-muted">
          Assign coaches to routes with conflict checks and configure base fares.
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
          <input
            value={routeName}
            onChange={(e) => setRouteName(e.target.value)}
            placeholder="Route"
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <input
            value={busReg}
            onChange={(e) => setBusReg(e.target.value)}
            placeholder="Bus Reg"
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <input
            type="time"
            value={dep}
            onChange={(e) => setDep(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <input
            type="number"
            value={fare}
            onChange={(e) => setFare(Number(e.target.value))}
            placeholder="Base Fare INR"
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-saffron px-4 py-2 text-sm font-bold text-white hover:bg-saffron-hover"
          >
            <Plus className="h-4 w-4" />
            <span>Create Schedule</span>
          </button>
        </div>
        {conflictErr && (
          <p className="text-xs font-semibold text-red-600">{conflictErr}</p>
        )}
      </form>

      <div className="space-y-3">
        {schedules.map((s) => (
          <div
            key={s.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div className="flex items-center gap-3">
              <CalendarClock className="h-5 w-5 text-saffron" />
              <div>
                <p className="font-bold text-navy">{s.routeName}</p>
                <p className="text-xs text-ink-muted">
                  Coach: {s.busReg} • Departure: {s.departureIst} IST{" "}
                  {s.overnight ? "(Overnight)" : "(Daytime)"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-bold text-navy">₹{s.baseFareInr}</span>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                Active
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
