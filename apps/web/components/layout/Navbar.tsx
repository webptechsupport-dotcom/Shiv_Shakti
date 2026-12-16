"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { LogOut, Menu, Ticket, User, X } from "lucide-react";
import { Logo } from "./Logo";
import { useAuthStore } from "@/store";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Book Tickets", href: "/search" },
  { label: "Our Fleet", href: "/fleet" },
  { label: "Popular Routes", href: "/routes" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
  { label: "My Bookings", href: "/my-bookings" },
];

export function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuthStore();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 48);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const useTransparent = isHome && !scrolled;

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        useTransparent
          ? "bg-gradient-to-b from-navy/85 via-navy/45 to-transparent text-white"
          : "bg-white/95 backdrop-blur-md text-navy border-b border-slate-200/80 shadow-sm"
      )}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo variant={useTransparent ? "light" : "dark"} />

        {/* Desktop Nav */}
        <nav
          aria-label="Primary Navigation"
          className="hidden xl:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative py-2 text-sm font-medium transition-colors",
                  useTransparent
                    ? active
                      ? "text-white font-semibold"
                      : "text-slate-200 hover:text-white"
                    : active
                    ? "text-saffron font-semibold"
                    : "text-slate-600 hover:text-navy"
                )}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={{ type: "spring", stiffness: 320, damping: 28 }}
                    className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-saffron"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          {user ? (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                href="/my-bookings"
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors",
                  useTransparent
                    ? "bg-white/15 text-white hover:bg-white/25"
                    : "bg-slate-100 text-navy hover:bg-slate-200"
                )}
              >
                <User className="h-3.5 w-3.5 text-saffron" />
                <span>{user.name}</span>
              </Link>
              <button
                type="button"
                onClick={logout}
                aria-label="Sign out of demo session"
                className={cn(
                  "inline-flex h-9 w-9 items-center justify-center rounded-xl transition-colors",
                  useTransparent
                    ? "text-slate-200 hover:bg-white/15 hover:text-white"
                    : "text-slate-500 hover:bg-slate-100 hover:text-navy"
                )}
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className={cn(
                "hidden sm:inline-flex items-center justify-center rounded-xl px-5 py-2.5 text-xs font-bold tracking-wide transition-all",
                useTransparent
                  ? "bg-saffron text-white shadow-md hover:bg-saffron-hover"
                  : "bg-navy text-white hover:bg-navy-800"
              )}
            >
              Login / Sign Up
            </Link>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className={cn(
              "inline-flex h-11 w-11 items-center justify-center rounded-xl xl:hidden transition-colors",
              useTransparent
                ? "bg-white/15 text-white hover:bg-white/25"
                : "bg-slate-100 text-navy hover:bg-slate-200"
            )}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Animated Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden border-t border-slate-200 bg-white text-navy shadow-floating xl:hidden"
          >
            <div className="mx-auto max-w-7xl space-y-1 px-4 py-5 sm:px-6">
              {NAV_ITEMS.map((item, idx) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);

                return (
                  <motion.div
                    key={item.href}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.03 }}
                  >
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition-colors",
                        active
                          ? "bg-saffron-soft text-saffron-hover"
                          : "text-slate-700 hover:bg-slate-50 hover:text-navy"
                      )}
                    >
                      <span>{item.label}</span>
                      {item.href === "/my-bookings" && (
                        <Ticket className="h-4 w-4 text-saffron" />
                      )}
                    </Link>
                  </motion.div>
                );
              })}

              <div className="mt-4 border-t border-slate-100 pt-4">
                {user ? (
                  <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <User className="h-4 w-4 text-saffron" />
                      <div>
                        <p className="text-sm font-bold text-navy">{user.name}</p>
                        <p className="text-xs text-ink-muted">
                          {user.isGuest ? "Guest Demo Mode" : user.emailOrMobile}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={logout}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-slate-100"
                    >
                      Sign Out
                    </button>
                  </div>
                ) : (
                  <Link
                    href="/login"
                    className="flex w-full items-center justify-center rounded-xl bg-saffron px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-saffron-hover"
                  >
                    Login / Sign Up
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
