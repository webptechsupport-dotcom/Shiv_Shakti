"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import { ChevronDown, MapPin } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced || !bgRef.current || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        bgRef.current,
        { scale: 1.08, y: 0 },
        {
          scale: 1,
          duration: 1.8,
          ease: "power3.out",
        }
      );

      gsap.to(bgRef.current, {
        y: 65,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[92vh] w-full items-center overflow-hidden bg-navy pt-24 pb-36 sm:pb-40 lg:min-h-[95vh]"
    >
      {/* Background Himalayan Coach Image with GSAP Parallax */}
      <div
        ref={bgRef}
        className="absolute inset-0 will-change-transform"
        aria-hidden="true"
      >
        <img
          src="/images/hero-coach.jpg"
          alt="Shiv Shakti Travels luxury coach winding along a misty Himalayan mountain highway at golden sunrise"
          className="h-full w-full object-cover object-center"
        />
      </div>

      {/* Atmospheric Depth Scrims */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-navy/92 via-navy/65 to-navy/25"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-navy via-transparent to-navy/55"
        aria-hidden="true"
      />

      {/* Oversized Editorial Background Typography */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[18%] sm:top-[16%] flex justify-center overflow-hidden select-none"
      >
        <motion.span
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 0.11, y: 0 }}
          transition={{ duration: 1.1, ease: "easeOut" }}
          className="font-heading text-[16vw] sm:text-[13vw] lg:text-[11.5rem] font-extrabold uppercase tracking-[0.14em] text-white whitespace-nowrap leading-none"
        >
          SHIV SHAKTI
        </motion.span>
      </div>

      {/* Foreground Content */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-navy/60 px-4 py-1.5 backdrop-blur-md"
          >
            <span className="h-2 w-2 rounded-full bg-saffron animate-pulse" />
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-saffron-light">
              Himalayan &amp; North India Intercity Coaches (POC)
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.1 }}
            className="font-heading text-4xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-[4.25rem] lg:leading-[1.06]"
          >
            The Road Ahead.
            <br />
            <span className="text-saffron-light">The Comfort Within.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.2 }}
            className="max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg"
          >
            Discover seamless journeys, comfortable rides and unforgettable
            destinations with Shiv Shakti Travels.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.3 }}
            className="flex flex-wrap items-center gap-3 pt-1 text-xs font-medium text-slate-300 sm:text-sm"
          >
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 backdrop-blur-sm">
              <MapPin className="h-3.5 w-3.5 text-saffron" />
              Delhi • Chandigarh • Dharamshala • Manali • Shimla
            </span>
          </motion.div>
        </div>
      </div>

      {/* Subtle Scroll Indicator */}
      <motion.a
        href="#booking-widget"
        aria-label="Scroll to bus search"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7, duration: 0.6 }}
        className="absolute bottom-24 right-6 z-20 hidden items-center gap-2 rounded-full border border-white/15 bg-navy/55 px-3.5 py-2 text-xs font-medium text-slate-200 backdrop-blur-md hover:border-saffron hover:text-white transition-colors lg:inline-flex"
      >
        <span>Plan Journey</span>
        <motion.span
          animate={{ y: [0, 4, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        >
          <ChevronDown className="h-4 w-4 text-saffron-light" />
        </motion.span>
      </motion.a>
    </section>
  );
}
