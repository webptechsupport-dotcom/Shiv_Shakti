import Link from "next/link";
import { ArrowRight, Bus, Clock } from "lucide-react";
import { POPULAR_ROUTES } from "@/data";
import { formatINR, getTodayISO } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Popular Routes",
};

export default function RoutesPage() {
  const today = getTodayISO();

  return (
    <div className="min-h-screen bg-canvas pt-24 pb-20">
      <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-navy p-8 text-white sm:p-12">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-saffron-light">
            Route Network (Demonstration POC)
          </span>
          <h1 className="mt-2 font-heading text-3xl font-extrabold sm:text-5xl">
            Popular Himalayan &amp; Intercity Routes
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Select any demonstration route below to view schedules, compare
            coaches, and explore interactive seat maps.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {POPULAR_ROUTES.map((route) => (
            <div
              key={route.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-editorial"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="saffron">
                    <Bus className="h-3 w-3" />
                    {route.featuredBusCategory}
                  </Badge>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink-muted tabular-nums">
                    <Clock className="h-3.5 w-3.5" />
                    {route.duration}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="font-heading text-xl font-extrabold text-navy">
                    {route.originName}
                  </span>
                  <div className="flex flex-1 items-center px-2">
                    <div className="h-0.5 flex-1 border-b-2 border-dashed border-slate-300" />
                    <ArrowRight className="mx-1 h-4 w-4 text-saffron" />
                  </div>
                  <span className="font-heading text-xl font-extrabold text-navy text-right">
                    {route.destinationName}
                  </span>
                </div>

                <p className="text-xs text-ink-muted">
                  Key Stops: {route.highlights.join(" • ")} • {route.distanceKm}{" "}
                  km
                </p>
                <p className="text-xs font-medium text-ink">{route.frequency}</p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                <div>
                  <span className="block text-[11px] text-ink-muted">
                    Starting Fare (Demo)
                  </span>
                  <span className="font-heading text-xl font-extrabold text-navy tabular-nums">
                    {formatINR(route.startingFare)}
                  </span>
                </div>
                <Button asChild size="sm">
                  <Link
                    href={`/search?from=${route.originId}&to=${route.destinationId}&date=${today}`}
                  >
                    <span>Book Now</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
