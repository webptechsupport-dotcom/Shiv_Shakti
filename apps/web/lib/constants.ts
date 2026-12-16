export const STORAGE_KEYS = {
  BOOKINGS: "sst_demo_bookings_v1",
  RECENT_SEARCHES: "sst_demo_recent_searches_v1",
  AUTH_SESSION: "sst_demo_auth_session_v1",
  BOOKING_DRAFT: "sst_demo_booking_draft_v1",
} as const;

export const DEMO_TAX_RATE = 0.05; // 5% demonstration GST
export const RESERVATION_TIMEOUT_SECONDS = 600; // 10-minute simulated hold
export const MAX_SEATS_PER_BOOKING = 6;
