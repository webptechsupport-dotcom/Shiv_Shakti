export interface ApiMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiErrorPayload {
  code: string;
  message: string;
  details?: unknown;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  meta?: ApiMeta;
  error?: ApiErrorPayload;
  correlationId?: string;
}

export type RoleSlug =
  | "CUSTOMER"
  | "SUPER_ADMIN"
  | "OPERATIONS_MANAGER"
  | "BOOKING_MANAGER"
  | "FINANCE_MANAGER"
  | "SUPPORT_EXECUTIVE";

export interface AuthUser {
  id: string;
  email: string;
  mobile: string | null;
  fullName: string;
  roles: RoleSlug[];
  permissions: string[];
  isEmailVerified: boolean;
  isMobileVerified: boolean;
}

export interface AuthTokensResponse {
  accessToken: string;
  refreshToken?: string;
  user: AuthUser;
}

export interface CityDto {
  id: string;
  name: string;
  code: string;
  state: string;
  isHub: boolean;
}

export interface StopDto {
  id: string;
  cityId: string;
  name: string;
  landmark: string;
  address: string;
  type: "BOARDING" | "DROPPING" | "BOTH";
}

export interface AmenityDto {
  id: string;
  code: string;
  name: string;
  iconName: string;
}

export interface BusTypeDto {
  id: string;
  name: string;
  slug: string;
  isAc: boolean;
  isSleeper: boolean;
  description: string | null;
}

export type SeatDeck = "LOWER" | "UPPER";
export type SeatType = "SEATER" | "SEMI_SLEEPER" | "SLEEPER";
export type SeatInventoryStatus =
  | "AVAILABLE"
  | "LOCKED"
  | "BOOKED"
  | "BLOCKED";

export interface SeatTemplateItem {
  id?: string;
  seatNumber: string;
  deck: SeatDeck;
  rowIndex: number;
  colIndex: number;
  seatType: SeatType;
  isWindow: boolean;
  isLadiesOnly: boolean;
  priceMultiplierBps: number; // 10000 = 1.00x
}

export interface SeatLayoutDto {
  id: string;
  name: string;
  layoutType: string;
  totalSeats: number;
  rowsLower: number;
  colsLower: number;
  rowsUpper: number;
  colsUpper: number;
  aisleAfterCol: number;
  seats: SeatTemplateItem[];
}

export interface TripSeatDto {
  id: string;
  tripId: string;
  seatNumber: string;
  deck: SeatDeck;
  rowIndex: number;
  colIndex: number;
  seatType: SeatType;
  isWindow: boolean;
  isLadiesOnly: boolean;
  farePaise: number;
  status: SeatInventoryStatus;
  lockedUntil: string | null;
  heldByCurrentSession?: boolean;
}

export interface TripSearchResultDto {
  id: string;
  tripCode: string;
  busId: string;
  busName: string;
  registrationNumber: string;
  busType: BusTypeDto;
  imageUrl: string | null;
  originCity: CityDto;
  destinationCity: CityDto;
  departureAt: string;
  arrivalAt: string;
  durationMinutes: number;
  baseFarePaise: number;
  taxPercentBps: number;
  availableSeatsCount: number;
  totalSeatsCount: number;
  amenities: AmenityDto[];
  boardingPoints: Array<{ stop: StopDto; scheduledTime: string }>;
  droppingPoints: Array<{ stop: StopDto; scheduledTime: string }>;
  cancellationPolicySummary: string;
}

export interface SeatHoldDto {
  id: string;
  tripId: string;
  holdToken: string;
  expiresAt: string;
  status: "ACTIVE" | "EXPIRED" | "RELEASED" | "CONVERTED";
  seatIds: string[];
  seatNumbers: string[];
  baseFarePaise: number;
  taxPaise: number;
  discountPaise: number;
  convenienceFeePaise: number;
  totalPayablePaise: number;
}

export type BookingStatus =
  | "PENDING_PAYMENT"
  | "CONFIRMED"
  | "CANCELLED"
  | "COMPLETED"
  | "RECONCILIATION_REQUIRED";

export type PaymentStatus =
  | "CREATED"
  | "PENDING"
  | "CAPTURED"
  | "FAILED"
  | "REFUNDED";

export type RefundStatus =
  | "NONE"
  | "REQUESTED"
  | "PROCESSING"
  | "PROCESSED"
  | "FAILED";

export interface BookingPassengerDto {
  id: string;
  tripSeatId: string;
  seatNumber: string;
  fullName: string;
  age: number;
  gender: "MALE" | "FEMALE" | "OTHER";
  mobile: string;
  email: string;
}

export interface BookingDto {
  id: string;
  pnr: string;
  tripId: string;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  refundStatus: RefundStatus;
  busName: string;
  busTypeName: string;
  originCityName: string;
  destinationCityName: string;
  departureAt: string;
  arrivalAt: string;
  durationMinutes: number;
  boardingPointName: string;
  droppingPointName: string;
  baseFarePaise: number;
  taxPaise: number;
  discountPaise: number;
  convenienceFeePaise: number;
  totalFarePaise: number;
  refundedAmountPaise: number;
  seatNumbers: string[];
  passengers: BookingPassengerDto[];
  ticketVerificationToken?: string;
  createdAt: string;
}

export interface AdminDashboardMetricsDto {
  totalBookings: number;
  todaysBookings: number;
  upcomingJourneys: number;
  totalRevenuePaise: number;
  activeBuses: number;
  availableBuses: number;
  occupancyPercentage: number;
  cancelledBookings: number;
  pendingRefunds: number;
  bookingTrends: Array<{ date: string; bookings: number; revenuePaise: number }>;
  popularRoutes: Array<{ routeName: string; bookings: number; revenuePaise: number }>;
}
