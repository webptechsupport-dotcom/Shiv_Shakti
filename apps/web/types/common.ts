import type { AmenityId, BusCategory } from "./bus";

export interface FAQItem {
  id: string;
  category: "Booking" | "Seats & Boarding" | "Payments & Refunds" | "Travel Support";
  question: string;
  answer: string;
  isDraftPolicy?: boolean;
}

export interface CompanyInfo {
  name: string;
  tagline: string;
  shortDescription: string;
  supportPhonePlaceholder: string;
  supportEmailPlaceholder: string;
  whatsappPlaceholderNote: string;
  officeAddressPlaceholder: string;
  supportHoursPlaceholder: string;
  pocNotice: string;
}

export interface DemoUser {
  id: string;
  name: string;
  emailOrMobile: string;
  isGuest: boolean;
  loggedInAt: string;
}

export type TimeWindow = "early-morning" | "morning" | "afternoon" | "night";

export type SortOption =
  | "lowest-price"
  | "highest-price"
  | "earliest-departure"
  | "shortest-duration"
  | "most-seats";

export interface SearchFilters {
  priceRange: [number, number];
  departureWindows: TimeWindow[];
  arrivalWindows: TimeWindow[];
  acTypes: ("ac" | "non-ac")[];
  seatTypes: ("seater" | "sleeper")[];
  categories: BusCategory[];
  amenities: AmenityId[];
  boardingPoints: string[];
  droppingPoints: string[];
}
