import Link from "next/link";
import { ArrowRight, Compass, HeartHandshake, ShieldCheck } from "lucide-react";
import { FLEET_MODELS } from "@/data";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "About Us",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-canvas pt-20 pb-20">
      {/* Cinematic Banner */}
      <section className="relative overflow-hidden bg-navy py-20 text-white sm:py-28">
        <img
          src="/images/hero-coach.jpg"
          alt="Shiv Shakti Travels Himalayan coach"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/85 to-navy/60" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-block rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-saffron-light">
            Draft Company Profile (POC)
          </span>
          <h1 className="mt-4 max-w-3xl font-heading text-3xl font-extrabold sm:text-5xl">
            Every Journey Begins With Trust.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-base">
            This About Us page presents a draft brand introduction for SHIV
            SHAKTI TRAVELS designed for client review and ready to be customized
            with verified company details.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-4 pt-16 sm:px-6 lg:px-8">
        {/* Introduction + Vision & Mission */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm lg:col-span-6">
            <span className="text-xs font-bold uppercase tracking-wider text-saffron">
              Company Introduction (Draft)
            </span>
            <h2 className="font-heading text-2xl font-extrabold text-navy">
              Built for Scenic Corridors &amp; Dependable Connections
            </h2>
            <p className="text-sm leading-relaxed text-ink-muted">
              SHIV SHAKTI TRAVELS is envisioned as a modern, passenger-first
              intercity coach service connecting major plains hubs with northern
              hill destinations. From clear digital seat maps to clean cabin
              interiors, every touchpoint prioritizes comfort and clarity.
            </p>
            <p className="text-xs italic text-ink-muted">
              Note: Verified corporate background, fleet counts, and operational
              history will be added upon client confirmation.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-6">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-saffron-soft text-saffron">
                <Compass className="h-5 w-5" />
              </div>
              <h3 className="font-heading text-lg font-extrabold text-navy">
                Our Vision (Draft)
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-ink-muted sm:text-sm">
                To set a thoughtful benchmark for regional coach travel in India
                where booking online and stepping onboard feel equally calm,
                transparent, and welcoming.
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-saffron-light">
                <HeartHandshake className="h-5 w-5" />
              </div>
              <h3 className="font-heading text-lg font-extrabold text-navy">
                Our Mission (Draft)
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-ink-muted sm:text-sm">
                To pair comfortable coaches and clearly communicated boarding
                points with responsive passenger assistance at every stage of
                the trip.
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-navy p-6 text-white sm:col-span-2">
              <div className="flex items-start gap-4">
                <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-saffron-light" />
                <div>
                  <h3 className="font-heading text-lg font-bold">
                    Commitment to Customer Comfort
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
                    Clean seating ergonomics, transparent fare breakdowns, and
                    accessible booking tools form the core of the passenger
                    experience demonstrated across this platform.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Fleet Preview */}
        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-saffron">
                Fleet Showcase
              </span>
              <h2 className="mt-1 font-heading text-2xl font-extrabold text-navy sm:text-3xl">
                Coaches Configured for Every Route
              </h2>
            </div>
            <Button asChild variant="outline">
              <Link href="/fleet">
                <span>View Full Fleet</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FLEET_MODELS.map((bus) => (
              <Link
                key={bus.id}
                href={`/fleet#${bus.id}`}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm hover:shadow-editorial transition-shadow"
              >
                <div className="h-44 overflow-hidden">
                  <img
                    src={bus.exteriorImage}
                    alt={bus.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <p className="text-[11px] font-bold text-saffron">
                    {bus.category}
                  </p>
                  <h3 className="mt-1 font-heading text-base font-extrabold text-navy">
                    {bus.name}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Contact CTA */}
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-navy p-8 text-white sm:flex-row sm:items-center sm:p-10">
          <div>
            <h2 className="font-heading text-2xl font-extrabold sm:text-3xl">
              Questions or Feedback on This Showcase?
            </h2>
            <p className="mt-1.5 text-sm text-slate-300">
              Explore our support desk page or test a complete booking journey.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/contact">Contact Support</Link>
            </Button>
            <Button asChild variant="outline" className="border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white">
              <Link href="/search">Book Tickets</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
