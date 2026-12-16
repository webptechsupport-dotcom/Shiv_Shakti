import { INITIAL_DEMO_BOOKINGS } from "@/data";
import { STORAGE_KEYS } from "@/lib/constants";
import type { BookingRecord } from "@/types";

export const bookingService = {
  getAll(): BookingRecord[] {
    if (typeof window === "undefined") return INITIAL_DEMO_BOOKINGS;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEYS.BOOKINGS);
      if (!raw) {
        window.localStorage.setItem(
          STORAGE_KEYS.BOOKINGS,
          JSON.stringify(INITIAL_DEMO_BOOKINGS)
        );
        return INITIAL_DEMO_BOOKINGS;
      }
      const parsed = JSON.parse(raw) as BookingRecord[];
      return Array.isArray(parsed) ? parsed : INITIAL_DEMO_BOOKINGS;
    } catch {
      return INITIAL_DEMO_BOOKINGS;
    }
  },

  getByPnr(pnr: string): BookingRecord | undefined {
    const all = this.getAll();
    return all.find((b) => b.pnr.toLowerCase() === pnr.toLowerCase());
  },

  saveBooking(booking: BookingRecord): BookingRecord[] {
    const existing = this.getAll();
    const filtered = existing.filter((b) => b.pnr !== booking.pnr);
    const updated = [booking, ...filtered];
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(updated));
    }
    return updated;
  },

  cancelBooking(pnr: string): BookingRecord[] {
    const existing = this.getAll();
    const updated = existing.map((b) =>
      b.pnr === pnr
        ? {
            ...b,
            bookingStatus: "Cancelled" as const,
            refundStatus: "Simulated Refund Issued" as const,
            cancelledAt: new Date().toISOString(),
          }
        : b
    );
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(updated));
    }
    return updated;
  },
};
