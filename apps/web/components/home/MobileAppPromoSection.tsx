import Link from "next/link";
import { Bell, Smartphone, Ticket, Zap } from "lucide-react";

export function MobileAppPromoSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-3xl bg-navy text-white shadow-floating">
        <div className="grid grid-cols-1 items-center gap-8 p-8 sm:p-12 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <span className="inline-block rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-saffron-light">
              iOS &amp; Android Companion Apps
            </span>
            <h2 className="font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">
              Book &amp; Manage Your Journey on the Go
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Built with React Native &amp; Expo sharing the exact same real-time
              seat locking engine, digital tickets, and instant notifications as
              our web platform.
            </p>
            <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-3 text-xs">
              <div className="flex items-center gap-2 rounded-xl bg-white/5 p-3">
                <Zap className="h-4 w-4 text-saffron" />
                <span>Real-time seat sync</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-white/5 p-3">
                <Ticket className="h-4 w-4 text-saffron" />
                <span>Offline boarding pass</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-white/5 p-3">
                <Bell className="h-4 w-4 text-saffron" />
                <span>Journey alerts</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/search"
                className="inline-flex items-center gap-2 rounded-xl bg-saffron px-5 py-3 text-sm font-bold text-white hover:bg-saffron-hover transition-colors"
              >
                <Smartphone className="h-4 w-4" />
                <span>Book on Web Now</span>
              </Link>
              <Link
                href="/support"
                className="inline-flex items-center rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold text-white hover:border-saffron-light transition-colors"
              >
                Mobile Release Info
              </Link>
            </div>
          </div>

          <div className="flex justify-center lg:col-span-5">
            <div className="w-full max-w-xs rounded-[2.2rem] border-4 border-white/15 bg-navy-800 p-5 shadow-2xl">
              <div className="mx-auto mb-4 h-1.5 w-16 rounded-full bg-white/20" />
              <div className="space-y-3 rounded-2xl bg-white p-4 text-navy">
                <p className="text-[10px] font-bold uppercase tracking-wider text-saffron">
                  Mobile Boarding Pass
                </p>
                <p className="font-heading text-lg font-extrabold">
                  Delhi → Dharamshala
                </p>
                <p className="text-xs text-ink-muted">
                  Volvo Multi-Axle AC Sleeper • Seats L1, L2
                </p>
                <div className="rounded-xl bg-slate-100 p-3 text-xs font-bold text-navy">
                  Live Seat Lock • Instant PNR • Push Alerts
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
