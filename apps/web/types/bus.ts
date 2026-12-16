export type AmenityId =
  | "ac"
  | "recliner"
  | "charging"
  | "wifi"
  | "reading_light"
  | "legroom"
  | "luggage"
  | "gps"
  | "clean_interior"
  | "emergency";

export interface Amenity {
  id: AmenityId;
  label: string;
  description: string;
  iconName: string;
}

export interface City {
  id: string;
  name: string;
  code: string;
  state: string;
  isHub?: boolean;
  tagline: string;
}

export interface Destination {
  id: string;
  cityId: string;
  name: string;
  state: string;
  altitude?: string;
  tagline: string;
  description: string;
  startingFare: number;
  sampleDuration: string;
  defaultOriginId: string;
  image: string;
  featured?: boolean;
}

export type BusCategory =
  | "Volvo Multi-Axle AC Sleeper"
  | "Luxury AC Semi-Sleeper"
  | "Premium AC Seater"
  | "Deluxe Non-AC Seater";

export type SeatLayoutType = "2x2-seater" | "2x1-seater" | "sleeper-2x1";
export type DeckType = "lower" | "upper";
export type SeatKind = "seater" | "sleeper";
export type SeatAvailability = "available" | "booked" | "reserved";
export type SeatVisualState = SeatAvailability | "selected";

export interface SeatDefinition {
  id: string;
  number: string;
  deck: DeckType;
  row: number;
  col: number; // 0..3 for 2x2, 0..2 for 2x1 / sleeper-2x1 (aisle is gap)
  kind: SeatKind;
  isWindow: boolean;
  fare: number;
  status: SeatAvailability;
}

export interface BoardingDroppingPoint {
  id: string;
  name: string;
  landmark: string;
  address: string;
  time: string;
  type: "boarding" | "dropping";
}

export interface BusFleetModel {
  id: string;
  name: string;
  category: BusCategory;
  layoutType: SeatLayoutType;
  seatingCapacity: number;
  isAC: boolean;
  isSleeper: boolean;
  shortDescription: string;
  fullDescription: string;
  exteriorImage: string;
  interiorImage: string;
  amenities: AmenityId[];
  specs: {
    chassis: string;
    suspension: string;
    climate: string;
    configuration: string;
  };
}

export interface RouteInfo {
  id: string;
  originId: string;
  destinationId: string;
  originName: string;
  destinationName: string;
  distanceKm: number;
  duration: string;
  durationMinutes: number;
  startingFare: number;
  featuredBusCategory: BusCategory;
  frequency: string;
  highlights: string[];
}

export interface BusSchedule {
  id: string;
  busModelId: string;
  busName: string;
  category: BusCategory;
  isAC: boolean;
  isSleeper: boolean;
  layoutType: SeatLayoutType;
  routeId: string;
  originId: string;
  destinationId: string;
  originName: string;
  destinationName: string;
  departureTime: string; // HH:mm 24h
  arrivalTime: string; // HH:mm 24h
  arrivalNextDay: boolean;
  duration: string;
  durationMinutes: number;
  baseFare: number;
  amenities: AmenityId[];
  boardingPoints: BoardingDroppingPoint[];
  droppingPoints: BoardingDroppingPoint[];
  cancellationSummary: string;
  cancellationRules: string[];
  image: string;
  interiorImage: string;
  seats: SeatDefinition[];
  isLiveApi?: boolean;
}
