"use client";

import { useState } from "react";
import { ArrowRight, Plus } from "lucide-react";

interface RouteRow {
  id: string;
  name: string;
  origin: string;
  destination: string;
  distanceKm: number;
  estimatedMinutes: number;
  status: "ACTIVE" | "INACTIVE";
}

export default function AdminRoutesPage() {
  const [routes, setRoutes] = useState<RouteRow[]>([
    {
      id: "r1",
      name: "Delhi → Dharamshala (Demo)",
      origin: "Delhi",
      destination: "Dharamshala",
      distanceKm: 475,
      estimatedMinutes: 615,
      status: "ACTIVE",
    },
    {
      id: "r2",
      name: "Chandigarh → Manali (Demo)",
      origin: "Chandigarh",
      destination: "Manali",
      distanceKm: 295,
      estimatedMinutes: 450,
      status: "ACTIVE",
    },
  ]);

  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [distanceKm, setDistanceKm] = useState(250);
  const [estimatedMinutes, setEstimatedMinutes] = useState(360);

  const addRoute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!origin.trim() || !destination.trim()) return;
    setRoutes((prev) => [
      {
        id: `r-${Date.now()}`,
        name: `${origin} → ${destination}`,
        origin,
        destination,
        distanceKm,
        estimatedMinutes,
        status: "ACTIVE",
      },
      ...prev,
    ]);
    setOrigin("");
    setDestination("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">
          Routes &amp; Stop Sequence Management
        </h1>
        <p className="text-xs text-ink-muted">
          Configure origin/destination corridors, boarding/dropping sequences,
          distances, and estimated durations.
        </p>
      </div>

      <form
        onSubmit={addRoute}
        className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-5"
      >
        <input
          placeholder="Origin City"
          value={origin}
          onChange={(e) => setOrigin(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
        <input
          placeholder="Destination City"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
        <input
          type="number"
          placeholder="Distance (km)"
          value={distanceKm}
          onChange={(e) => setDistanceKm(Number(e.target.value))}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
        <input
          type="number"
          placeholder="Duration (mins)"
          value={estimatedMinutes}
          onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-saffron px-4 py-2 text-sm font-bold text-white hover:bg-saffron-hover"
        >
          <Plus className="h-4 w-4" />
          <span>Add Route</span>
        </button>
      </form>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {routes.map((r) => (
          <div
            key={r.id}
            className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div>
              <p className="flex items-center gap-2 font-bold text-navy">
                <span>{r.origin}</span>
                <ArrowRight className="h-4 w-4 text-saffron" />
                <span>{r.destination}</span>
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                {r.distanceKm} km • {Math.floor(r.estimatedMinutes / 60)}h{" "}
                {r.estimatedMinutes % 60}m
              </p>
            </div>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
              {r.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
