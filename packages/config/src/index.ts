export const BRAND = {
  name: "SHIV SHAKTI TRAVELS",
  tagline: "Every Journey Begins With Trust.",
  heroHeadline: "Your Journey. Our Responsibility.",
  heroSubcopy:
    "Experience comfortable, reliable and convenient travel with Shiv Shakti Travels.",
  timezone: "Asia/Kolkata",
  currency: "INR",
} as const;

export const COLORS = {
  primary: "#0F172A", // Deep navy blue
  secondary: "#2563EB", // Royal blue
  accent: "#F97316", // Saffron orange
  background: "#F8FAFC", // Off-white
  text: "#1E293B", // Dark slate
  success: "#16A34A",
  error: "#DC2626",
  white: "#FFFFFF",
  muted: "#64748B",
} as const;

export const BOOKING_RULES = {
  defaultSeatHoldTtlSeconds: 600, // 10 minutes
  maxSeatsPerBooking: 6,
} as const;

export function formatPaiseToINR(paise: number): string {
  const rupees = Math.round(paise / 100);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(rupees);
}

export function paiseToRupees(paise: number): number {
  return Number((paise / 100).toFixed(2));
}
