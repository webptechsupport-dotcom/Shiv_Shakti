# SHIV SHAKTI TRAVELS — Complete Project Guide, Functions & Credentials Reference

> **Tagline:** *Every Journey Begins With Trust.*  
> **Scope Notice:** All IDs, passwords, database credentials, and payment keys listed below are **local development / seed defaults only** (matching `.env.example` and `apps/api/prisma/seed.ts`). Never reuse default credentials or secrets in production.

---

## 1. Local URLs & Services Overview

| Component | Local URL / Address | Stack | Purpose |
| --- | --- | --- | --- |
| **Customer Website (`apps/web`)** | `http://localhost:3000` | Next.js 15, React, TypeScript, Tailwind CSS, TanStack Query, Zustand, React Hook Form, Zod, Framer Motion, GSAP, jsPDF | Bus search, interactive seat selection, checkout, test-mode payment, ticket PDF, My Bookings |
| **Admin Console (`apps/admin`)** | `http://localhost:3001` | Next.js 15, TypeScript, Tailwind CSS, Recharts, TanStack Table | RBAC dashboard metrics, Fleet/Buses, Visual Seat Layout Builder, Routes, Schedules, Bookings & Refunds, Reports, Audit Logs |
| **Backend REST API (`apps/api`)** | `http://localhost:4000/api/v1` | NestJS 11, Prisma ORM, PostgreSQL, Redis, BullMQ, JWT, Zod, Swagger | Central booking engine, seat locking, auth/RBAC, payments, tickets, notifications, admin operations |
| **Swagger / OpenAPI Docs** | `http://localhost:4000/api/docs` | `@nestjs/swagger` | Interactive API documentation & endpoint explorer |
| **Mobile App (`apps/mobile`)** | Expo Go / Simulator | React Native, Expo, Expo Router, SecureStore, TanStack Query, Expo Notifications | iOS & Android customer booking app backed by `/api/v1` |
| **PostgreSQL (Docker `sst-postgres`)** | `localhost:5433` | `postgres:16-alpine` | Primary relational database (`5433:5432` mapped to avoid conflict with local Windows PostgreSQL on `5432`) |
| **Redis (Docker `sst-redis`)** | `localhost:6379` | `redis:7-alpine` | Atomic `SET NX EX 600` seat locks, live-seat pub/sub, BullMQ queues (falls back to in-memory lock in local dev if stopped) |
| **MinIO (Optional `storage` profile)** | `http://localhost:9000` (Console `:9001`) | S3-compatible storage | Optional object storage via `docker compose --profile storage up -d` |

---

## 2. All Local IDs, Passwords & Credentials (Development Only)

### A. Admin & Customer Login Accounts (Seeded by `pnpm db:seed`)

| Account Type | Role Slug | Email / Login ID | Mobile | Password | Access Scope |
| --- | --- | --- | --- | --- | --- |
| **Super Admin** | `SUPER_ADMIN` | `admin@shivshaktitravels.example` | `9999900001` | `ChangeMe@2026!` | Full access to `http://localhost:3001` & all `/api/v1/admin/*` endpoints (`INITIAL_ADMIN_EMAIL` / `INITIAL_ADMIN_PASSWORD` in `.env`) |
| **Demo Customer** | `CUSTOMER` | `customer.demo@shivshaktitravels.example` | `9876543210` | `Customer@123` | Customer login on `http://localhost:3000/login` & mobile app |

### B. Database & Infrastructure Credentials (`.env` / `apps/api/.env`)

| Service | Key / Field | Value (Dev Default) |
| --- | --- | --- |
| **PostgreSQL User** | `POSTGRES_USER` | `sst_user` |
| **PostgreSQL Password** | `POSTGRES_PASSWORD` | `sst_dev_password_change_me` |
| **PostgreSQL Database** | `POSTGRES_DB` | `shiv_shakti_travels` |
| **PostgreSQL Port (Docker)** | `POSTGRES_PORT` | `5433` |
| **Database Connection URL** | `DATABASE_URL` | `postgresql://sst_user:sst_dev_password_change_me@localhost:5433/shiv_shakti_travels?schema=public` |
| **Redis Connection URL** | `REDIS_URL` | `redis://localhost:6379` |
| **Payment Gateway Mode** | `PAYMENT_PROVIDER` / `PAYMENT_MODE` | `razorpay` / `test` (Test mode only; live payments blocked) |
| **Razorpay Test Placeholders** | `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | `rzp_test_placeholder_key` / `rzp_test_placeholder_secret` |
| **MinIO / S3 Defaults** | `S3_ACCESS_KEY` / `S3_SECRET_KEY` | `minioadmin` / `minioadmin` |

### C. Seeded Operator, Fleet, Cities & Routes (Dev Seed)

- **Operator:** `SHIV SHAKTI TRAVELS` (`slug: shiv-shakti-travels`)
- **Cities Seeded (each with 2 stops: `<City> Central ISBT` & `<City> Bypass Lounge`):**
  - `Delhi` (`DEL`), `Chandigarh` (`IXC`), `Dharamshala` (`DHM`), `Manali` (`MNL`), `Shimla` (`SLV`), `Amritsar` (`ATQ`), `McLeod Ganj` (`MCL`), `Dalhousie` (`DAL`)
- **Buses Seeded:**
  1. `Volvo 9600 Multi-Axle AC Sleeper` (`HP-01-SS-9601`, `36` berths, `sleeper-2x1`)
  2. `Himalayan Glider Luxury AC Semi-Sleeper` (`HP-01-SS-7204`, `30` seats, `2x1-seater`)
- **Routes & Trips Seeded (next 3 days in IST, `396` total seats):**
  1. `Delhi → Dharamshala (Demo)` (`DEL → DHM`, 475 km, 20:30 IST, ₹1,499 base)
  2. `Chandigarh → Manali (Demo)` (`IXC → MNL`, 295 km, 22:00 IST, ₹1,299 base)
  3. `Delhi → Shimla (Demo)` (`DEL → SLV`, 342 km, 21:15 IST, ₹1,199 base)
  4. `Chandigarh → Dharamshala (Demo)` (`IXC → DHM`, 245 km, 08:00 IST, ₹849 base)

---

## 3. Monorepo Folder Structure & Shared Packages

```text
shiv-shakti-travels/
├── apps/
│   ├── web/                # Customer website (Next.js 15 App Router, port 3000)
│   ├── admin/              # Admin operations console (Next.js 15 App Router, port 3001)
│   ├── mobile/             # React Native + Expo Router mobile app
│   └── api/                # NestJS backend + Prisma + PostgreSQL + Redis (port 4000)
├── packages/
│   ├── config/             # Brand constants, palette tokens, INR/paise currency helpers
│   ├── types/              # Shared TypeScript DTO contracts
│   ├── validation/         # Shared Zod schemas (register, login, seat hold, booking, layout, support)
│   ├── api-client/         # Typed ApiClient wrapper for /api/v1
│   └── ui/                 # Shared UI primitives & brand logo SVG assets
├── docs/                   # Workflow, deployment & app-store handover documentation
├── infrastructure/         # Dockerfiles & deployment configs
├── tests/                  # Playwright E2E test specifications
├── docker-compose.yml      # PostgreSQL (5433) + Redis (6379) + optional MinIO profile
└── PROJECT_README.md       # This full reference guide
```

---

## 4. Application Routes & Features

### A. Customer Website (`apps/web` — `http://localhost:3000`)

| Route | Function / Purpose |
| --- | --- |
| `/` | Homepage: sticky transparent-to-solid navbar, cinematic Himalayan coach hero, floating bus search widget (autocomplete, swap cities, Today/Tomorrow shortcuts), fleet showcase, popular destinations, why-choose-us |
| `/search` | Live bus search (`/api/v1/trips/search`) with AC/Sleeper/Sort filters + offline mock fallback |
| `/bus/[id]` | Coach details, amenities, boarding/dropping points, and live interactive seat selection workspace (`SeatBookingWorkspace`) |
| `/booking` & `/booking/[holdId]` | Active seat-hold summary & transition to passenger checkout |
| `/checkout` | Passenger details form (React Hook Form + Zod), boarding/dropping stop selector, emergency contact, terms acceptance; creates `PENDING_PAYMENT` booking (`POST /api/v1/bookings`) |
| `/payment` | Test-mode payment simulator (UPI / Card / NetBanking / Wallet) calling `/payments/create-order` + `/payments/simulate-test`, plus failure simulation test button |
| `/payment/status` | Payment status & verification feedback page |
| `/booking-confirmation` & `/booking/confirmation` | Confirmed PNR ticket view with downloadable PDF ticket (`jsPDF`) |
| `/ticket/[pnr]` | Direct PNR ticket lookup & download view |
| `/my-bookings` & `/my-bookings/[bookingId]` | Booking history, ticket retrieval, and cancellation details |
| `/login`, `/register`, `/forgot-password`, `/profile` | Customer authentication (`useAuthStore` + `/api/v1/auth/*`) & profile view |
| `/fleet`, `/routes`, `/about`, `/contact`, `/support` | Fleet gallery, route directory, company story, contact & support request submission |
| `/privacy-policy`, `/terms-and-conditions`, `/cancellation-refund-policy` | Legal and policy pages |

### B. Admin Dashboard (`apps/admin` — `http://localhost:3001`)

| Route | Function / Purpose |
| --- | --- |
| `/login` | Admin RBAC sign-in (`adminApi.login`, stores JWT access token in `localStorage` + HTTP-only cookie) |
| `/` | Operations Overview: live PostgreSQL KPIs (Total Bookings, Today's Bookings, Revenue, Active/Available Buses, Occupancy %, Upcoming/Cancelled/Refunds) + Recharts analytics |
| `/buses` | Fleet management (list, add, update buses & status) |
| `/seat-layouts` | Visual Seat Layout Builder (Lower/Upper deck grid builder, sleeper/seater tools, window & pricing multipliers, duplicate seat validation) |
| `/routes` | Route & Boarding/Dropping stop management |
| `/schedules` | Bus schedules, departure timings, and base fares |
| `/bookings` | PNR search & live PostgreSQL booking/payment/refund manifest table (`GET /api/v1/admin/bookings`) |
| `/reports` | Revenue & operational reporting views |
| `/audit-logs` | RBAC permission & system audit log viewer |

### C. Mobile App (`apps/mobile` — Expo Router)

- **Tabs (`(tabs)/`):** `index` (Home Search), `bookings` (Trips/Bookings), `notifications` (Push alerts), `profile` (Account)
- **Flows:** `onboarding`, `auth/login`, `auth/register`, `search/results`, `bus/[tripId]`, `checkout/passengers`, `payment/index`, `payment/status`, `booking/confirmation`, `booking/[id]/cancel`, `booking/[id]/refund`, `ticket/[pnr]`, `support`

---

## 5. Backend API Endpoints & Core Functions (`apps/api` — `/api/v1`)

### Health & Public Search
- `GET /api/v1/health` — Checks PostgreSQL + Redis connectivity (`healthy` status).
- `GET /api/v1/cities` — Lists active cities & terminals.
- `GET /api/v1/trips/search?from=&to=&date=&ac=&sleeper=&sort=` — Searches scheduled trips with available seat counts.
- `GET /api/v1/trips/:id` — Returns full trip details, boarding points, and dropping points.
- `GET /api/v1/trips/:id/seats` — Returns live seat inventory (`LOWER` / `UPPER` decks, paise fare, status).
- `SSE /api/v1/trips/:id/live-seats` — Real-time Server-Sent Events stream for seat status updates.

### Auth & Customer Account
- `POST /api/v1/auth/register` — Registers a customer account (returns JWT access/refresh tokens & sets cookies).
- `POST /api/v1/auth/login` — Authenticates Customer or Admin by email or mobile (`bcrypt` verification).
- `POST /api/v1/auth/refresh` — Issues rotated access & refresh tokens.
- `POST /api/v1/auth/logout` — Revokes refresh session & clears auth cookies.
- `GET /api/v1/customers/me` / `PATCH /api/v1/customers/me` — Fetch/update signed-in user profile.
- `POST /api/v1/customers/device-tokens` — Registers Expo push notification device token.

### Seat Locking, Bookings, Payments & Tickets
- `POST /api/v1/seat-holds` — Acquires atomic multi-seat locks (`Redis SET NX EX 600` or in-memory fallback) and marks seats `LOCKED` in PostgreSQL (`OptionalJwtAuthGuard` supports guest + logged-in users).
- `GET /api/v1/seat-holds/:id` / `DELETE /api/v1/seat-holds/:id` — Inspect or release active seat hold.
- `POST /api/v1/bookings` — Validates hold token, saves `Booking` (`PENDING_PAYMENT`) + `Passenger` records idempotently (`OptionalJwtAuthGuard`).
- `GET /api/v1/bookings` — Lists bookings for the authenticated user (`JwtAuthGuard`).
- `GET /api/v1/bookings/:id` — Fetches single booking details (`OptionalJwtAuthGuard`).
- `POST /api/v1/bookings/:id/cancel` — Cancels booking based on configurable policy slabs (`JwtAuthGuard`).
- `POST /api/v1/payments/create-order` — Creates `Payment` order record (`RazorpayProvider`, test mode, `OptionalJwtAuthGuard`).
- `POST /api/v1/payments/verify` — Verifies HMAC payment signature and confirms booking (`OptionalJwtAuthGuard`).
- `POST /api/v1/payments/simulate-test` — Simulates CAPTURED/FAILED payment strictly when `PAYMENT_MODE=test`; persists `Payment`, `Booking (CONFIRMED)`, `BookingSeat`, `Ticket`, and marks `TripSeat` as `BOOKED`.
- `POST /api/v1/payments/webhook` — Idempotent server-to-server payment webhook handler with HMAC signature check & deduplication.
- `GET /api/v1/refunds/:id` — Fetches refund status (`JwtAuthGuard`).
- `GET /api/v1/tickets/:pnr` / `GET /api/v1/tickets/:pnr/download` — Retrieves ticket details & PDF ticket.
- `GET /api/v1/tickets/verify/:token` — Verifies HMAC-signed non-PII ticket QR verification token.
- `POST /api/v1/support` — Submits customer support ticket (`OptionalJwtAuthGuard`).

### Admin & RBAC Endpoints (`JwtAuthGuard` + `PermissionsGuard`)
- `GET /api/v1/admin/dashboard` (`dashboard:read`) — Aggregated KPI metrics & trends.
- `GET /api/v1/admin/buses` (`buses:read`), `POST /api/v1/admin/buses`, `PATCH /api/v1/admin/buses/:id` (`buses:write`)
- `GET /api/v1/admin/seat-layouts` (`buses:read`), `POST /api/v1/admin/seat-layouts` (`layouts:write`)
- `GET /api/v1/admin/routes` (`buses:read`), `POST /api/v1/admin/routes` (`routes:write`)
- `GET /api/v1/admin/schedules` (`buses:read`), `POST /api/v1/admin/schedules` (`schedules:write`)
- `GET /api/v1/admin/bookings` (`bookings:read`) — Lists all system bookings (with optional PNR filter).
- `POST /api/v1/admin/refunds/:id/process` (`refunds:write`) — Processes pending customer refunds.
- `GET /api/v1/admin/reports` (`reports:read`) — Revenue & booking analytics.
- `GET /api/v1/admin/audit-logs` (`audit:read`) — RBAC & mutation audit trail.

### Seeded RBAC Roles
- `CUSTOMER`: Customer self-service booking & profile permissions
- `SUPER_ADMIN`: All 13 system permissions (`dashboard:read`, `buses:read/write`, `layouts:write`, `routes:write`, `schedules:write`, `fares:write`, `bookings:read/write`, `refunds:write`, `reports:read`, `audit:read`, `settings:write`)
- `OPERATIONS_MANAGER`: `dashboard:read`, `buses:read`, `buses:write`, `layouts:write`, `routes:write`, `schedules:write`
- `BOOKING_MANAGER`: `dashboard:read`, `bookings:read`, `bookings:write`, `buses:read`
- `FINANCE_MANAGER`: `dashboard:read`, `bookings:read`, `refunds:write`, `fares:write`, `reports:read`
- `SUPPORT_EXECUTIVE`: `dashboard:read`, `bookings:read`

---

## 6. Daily Development Commands (Windows PowerShell)

```powershell
# 1. Start Docker Desktop & database/Redis containers (first time / after reboot)
docker desktop start
docker compose up -d

# 2. First-time DB setup (already applied if volume exists)
pnpm db:migrate
pnpm db:seed

# 3. Start Web (3000), Admin (3001), and API (4000) together
pnpm dev

# 4. Run individual apps
pnpm --filter @shiv-shakti/api dev
pnpm --filter @shiv-shakti/web dev
pnpm --filter @shiv-shakti/admin dev

# 5. Quality checks
pnpm -r typecheck
pnpm --filter @shiv-shakti/api test
pnpm --filter @shiv-shakti/api build
pnpm --filter @shiv-shakti/web lint
pnpm --filter @shiv-shakti/admin lint
```
