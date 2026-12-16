import Link from "next/link";
import { ArrowRight, Users } from "lucide-react";
import { AMENITIES_MAP, FLEET_MODELS } from "@/data";
import { AmenityIcon } from "@/components/ui/AmenityIcon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Our Fleet",
};

export default function FleetPage() {
  return (
    <div className="min-h-screen bg-canvas pt-24 pb-20">
      <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-navy p-8 text-white sm:p-12">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-saffron-light">
            Demonstration Coach Showcase
          </span>
          <h1 className="mt-2 font-heading text-3xl font-extrabold sm:text-5xl">
            Designed for the Journey. Built for Comfort.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Explore our four coach categories crafted for North Indian and
            Himalayan corridors. Specifications and amenities shown below are
            configurable demonstration profiles.
          </p>
        </div>

        <div className="space-y-10">
          {FLEET_MODELS.map((bus) => (
            <section
              key={bus.id}
              id={bus.id}
              className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-editorial"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="grid grid-cols-1 gap-2 bg-navy-950 p-2 sm:grid-cols-2 lg:col-span-6 lg:grid-cols-1">
                  <div className="relative h-60 overflow-hidden rounded-2xl">
                    <img
                      src={bus.exteriorImage}
                      alt={`${bus.name} exterior`}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute bottom-3 left-3 rounded-lg bg-navy/80 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                      Exterior Profile
                    </span>
                  </div>
                  <div className="relative h-60 overflow-hidden rounded-2xl">
                    <img
                      src={bus.interiorImage}
                      alt={`${bus.name} cabin interior`}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute bottom-3 left-3 rounded-lg bg-navy/80 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                      Cabin Interior
                    </span>
                  </div>
                </div>

                <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="saffron">{bus.category}</Badge>
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-navy">
                        <Users className="h-4 w-4 text-saffron" />
                        {bus.seatingCapacity} Seats / Berths
                      </span>
                    </div>

                    <h2 className="font-heading text-2xl font-extrabold text-navy sm:text-3xl">
                      {bus.name}
                    </h2>
                    <p className="text-sm leading-relaxed text-ink-muted">
                      {bus.fullDescription}
                    </p>

                    <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-slate-200 bg-canvas p-4 text-xs sm:grid-cols-2">
                      <div>
                        <span className="block text-ink-muted">Chassis</span>
                        <span className="font-bold text-navy">
                          {bus.specs.chassis}
                        </span>
                      </div>
                      <div>
                        <span className="block text-ink-muted">Suspension</span>
                        <span className="font-bold text-navy">
                          {bus.specs.suspension}
                        </span>
                      </div>
                      <div>
                        <span className="block text-ink-muted">Climate</span>
                        <span className="font-bold text-navy">
                          {bus.specs.climate}
                        </span>
                      </div>
                      <div>
                        <span className="block text-ink-muted">
                          Configuration
                        </span>
                        <span className="font-bold text-navy">
                          {bus.specs.configuration}
                        </span>
                      </div>
                    </div>

                    <div>
                      <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-ink-muted">
                        Configurable Amenities
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {bus.amenities.map((aId) => {
                          const am = AMENITIES_MAP[aId];
                          if (!am) return null;
                          return (
                            <span
                              key={aId}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-ink"
                            >
                              <AmenityIcon
                                id={aId}
                                className="h-3.5 w-3.5 text-saffron"
                              />
                              {am.label}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 border-t border-slate-100 pt-5">
                    <Button asChild>
                      <Link href="/search">
                        <span>Search Schedules With This Fleet</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
