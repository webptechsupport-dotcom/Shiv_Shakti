import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  variant?: "light" | "dark";
  className?: string;
}

export function Logo({ variant = "dark", className }: LogoProps) {
  const isLight = variant === "light";

  return (
    <Link
      href="/"
      className={cn(
        "group inline-flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-saffron rounded-lg",
        className
      )}
    >
      <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy shadow-sm ring-1 ring-white/15 transition-transform duration-300 group-hover:scale-105">
        <svg
          viewBox="0 0 40 40"
          className="h-7 w-7"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M6 27L14.5 13L20.5 21.5L26.5 11L34 27H6Z"
            fill="#16243D"
            stroke="#FFB366"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M5 31C14 27 26 27 35 31"
            stroke="#FF6B00"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="30" cy="11" r="2.8" fill="#FF6B00" />
        </svg>
      </span>
      <span className="flex flex-col">
        <span
          className={cn(
            "font-heading text-base sm:text-lg font-extrabold tracking-tight leading-none transition-colors",
            isLight ? "text-white" : "text-navy"
          )}
        >
          SHIV SHAKTI <span className="text-saffron">TRAVELS</span>
        </span>
        <span
          className={cn(
            "mt-1 text-[9.5px] font-semibold uppercase tracking-[0.2em] leading-none transition-colors",
            isLight ? "text-saffron-light" : "text-ink-muted"
          )}
        >
          Every Journey Begins With Trust
        </span>
      </span>
    </Link>
  );
}
