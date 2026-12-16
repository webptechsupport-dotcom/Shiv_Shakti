import type {
  AdminDashboardMetricsDto,
  ApiResponse,
  AuthTokensResponse,
  AuthUser,
  BookingDto,
  CityDto,
  SeatHoldDto,
  SeatLayoutDto,
  TripSearchResultDto,
  TripSeatDto,
} from "@shiv-shakti/types";

export interface ApiClientConfig {
  baseUrl: string;
  getAccessToken?: () => string | null | Promise<string | null>;
  credentials?: RequestCredentials;
}

export class ApiClient {
  private readonly baseUrl: string;
  private readonly getAccessToken?: ApiClientConfig["getAccessToken"];
  private readonly credentials: RequestCredentials;

  constructor(config: ApiClientConfig) {
    this.baseUrl = config.baseUrl.replace(/\/$/, "");
    this.getAccessToken = config.getAccessToken;
    this.credentials = config.credentials ?? "include";
  }

  private async request<T>(
    path: string,
    init: RequestInit & { idempotencyKey?: string } = {}
  ): Promise<T> {
    const headers = new Headers(init.headers);
    if (!headers.has("Content-Type") && init.body) {
      headers.set("Content-Type", "application/json");
    }
    if (init.idempotencyKey) {
      headers.set("Idempotency-Key", init.idempotencyKey);
    }
    if (this.getAccessToken) {
      const token = await this.getAccessToken();
      if (token) headers.set("Authorization", `Bearer ${token}`);
    }

    const res = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers,
      credentials: this.credentials,
    });

    const json = (await res.json()) as ApiResponse<T>;
    if (!res.ok || !json.success) {
      const msg = json.error?.message || `Request failed (${res.status})`;
      const err = new Error(msg) as Error & { code?: string; status?: number };
      err.code = json.error?.code;
      err.status = res.status;
      throw err;
    }

    return json.data as T;
  }

  // Auth
  login(body: { emailOrMobile: string; password: string }) {
    return this.request<AuthTokensResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
    });
  }

  register(body: {
    fullName: string;
    email: string;
    mobile: string;
    password: string;
  }) {
    return this.request<AuthTokensResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(body),
    });
  }

  me() {
    return this.request<AuthUser>("/customers/me");
  }

  // Cities & Search
  getCities() {
    return this.request<CityDto[]>("/cities");
  }

  searchTrips(params: {
    from: string;
    to: string;
    date: string;
    ac?: string;
    sleeper?: string;
    sort?: string;
  }) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) qs.set(k, v);
    });
    return this.request<TripSearchResultDto[]>(`/trips/search?${qs.toString()}`);
  }

  getTrip(tripId: string) {
    return this.request<TripSearchResultDto>(`/trips/${tripId}`);
  }

  getTripSeats(tripId: string) {
    return this.request<TripSeatDto[]>(`/trips/${tripId}/seats`);
  }

  // Seat Holds
  createSeatHold(
    body: { tripId: string; tripSeatIds: string[]; discountCode?: string },
    idempotencyKey: string
  ) {
    return this.request<SeatHoldDto>("/seat-holds", {
      method: "POST",
      body: JSON.stringify(body),
      idempotencyKey,
    });
  }

  getSeatHold(holdId: string) {
    return this.request<SeatHoldDto>(`/seat-holds/${holdId}`);
  }

  releaseSeatHold(holdId: string) {
    return this.request<{ released: boolean }>(`/seat-holds/${holdId}`, {
      method: "DELETE",
    });
  }

  // Bookings & Payments
  createBooking(
    body: {
      holdId: string;
      holdToken: string;
      boardingStopId: string;
      droppingStopId: string;
      emergencyContact?: string;
      passengers: Array<{
        tripSeatId: string;
        fullName: string;
        age: number;
        gender: "MALE" | "FEMALE" | "OTHER";
        mobile: string;
        email: string;
      }>;
      acceptedTerms: true;
    },
    idempotencyKey: string
  ) {
    return this.request<BookingDto>("/bookings", {
      method: "POST",
      body: JSON.stringify(body),
      idempotencyKey,
    });
  }

  listMyBookings() {
    return this.request<BookingDto[]>("/bookings");
  }

  getBooking(bookingId: string) {
    return this.request<BookingDto>(`/bookings/${bookingId}`);
  }

  cancelBooking(bookingId: string, reason?: string) {
    return this.request<BookingDto>(`/bookings/${bookingId}/cancel`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    });
  }

  createPaymentOrder(bookingId: string, idempotencyKey: string) {
    return this.request<{
      paymentId: string;
      provider: string;
      mode: "test" | "live";
      providerOrderId: string;
      amountPaise: number;
      currency: string;
      keyId: string;
    }>("/payments/create-order", {
      method: "POST",
      body: JSON.stringify({ bookingId }),
      idempotencyKey,
    });
  }

  verifyPayment(body: {
    bookingId: string;
    providerOrderId: string;
    providerPaymentId: string;
    providerSignature: string;
  }) {
    return this.request<BookingDto>("/payments/verify", {
      method: "POST",
      body: JSON.stringify(body),
    });
  }

  simulateTestPayment(body: {
    bookingId: string;
    providerOrderId: string;
    method?: string;
    simulateFailure?: boolean;
  }) {
    return this.request<BookingDto>("/payments/simulate-test", {
      method: "POST",
      body: JSON.stringify(body),
    });
  }

  getTicketByPnr(pnr: string) {
    return this.request<BookingDto>(`/tickets/${pnr}`);
  }

  // Admin
  getAdminDashboard() {
    return this.request<AdminDashboardMetricsDto>("/admin/dashboard");
  }

  listAdminBookings(pnr?: string) {
    const qs = pnr ? `?pnr=${encodeURIComponent(pnr)}` : "";
    return this.request<BookingDto[]>(`/admin/bookings${qs}`);
  }

  getAdminSeatLayouts() {
    return this.request<SeatLayoutDto[]>("/admin/seat-layouts");
  }

  createAdminSeatLayout(body: unknown) {
    return this.request<SeatLayoutDto>("/admin/seat-layouts", {
      method: "POST",
      body: JSON.stringify(body),
    });
  }
}
