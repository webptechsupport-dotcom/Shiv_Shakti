# SHIV SHAKTI TRAVELS — Full-Stack Online Bus Booking Platform

**Tagline:** *Every Journey Begins With Trust.*

A modular monorepo platform for **SHIV SHAKTI TRAVELS**, combining a customer-facing Next.js website, a Next.js RBAC administrative dashboard, cross-platform React Native + Expo iOS/Android mobile apps, and a NestJS + Prisma + PostgreSQL + Redis + BullMQ modular monolith backend.

---

## Monorepo Architecture

```text
shiv-shakti-travels/
├── apps/
│   ├── web/        # Next.js 15 Customer Website (20 routes, TanStack Query, Framer Motion, GSAP, jsPDF)
│   ├── admin/      # Next.js 15 Admin Console (Recharts, TanStack Table, Visual Seat Layout Builder)
│   ├── mobile/     # React Native + Expo Router iOS/Android App (SecureStore, Notifications, EAS)
│   └── api/        # NestJS Modular Monolith (/api/v1, Prisma PostgreSQL, Redis, BullMQ, Swagger)
├── packages/
│   ├── config/     # Shared brand constants, palette tokens, INR/paise formatters
│   ├── types/      # Shared TypeScript DTOs across web, admin, mobile, api
│   ├── validation/ # Shared Zod schemas
│   ├── api-client/ # Typed fetch client for /api/v1
│   └── ui/         # Shared UI helpers & SVG brand paths
├── infrastructure/
│   └── docker/     # Dockerfiles for api, web, admin
├── docs/           # Booking workflow, deployment/backup, store handover docs
├── tests/          # Playwright E2E test specs
└── docker-compose.yml
```

---

## Quick Start (Local Development)

### 1. Start PostgreSQL, Redis & MinIO (Docker)
```bash
cp .env.example .env
docker compose up -d
```

### 2. Install Workspace Dependencies & Generate Prisma Client
```bash
pnpm install
pnpm db:generate
```

### 3. Run Database Migrations & Development Seed
```bash
pnpm db:migrate
psql "$DATABASE_URL" -f apps/api/prisma/migrations/custom_partial_unique_booking_seats.sql
pnpm db:seed
```

### 4. Start Applications
```bash
pnpm dev
# Web:   http://localhost:3000
# Admin: http://localhost:3001
# API:   http://localhost:4000/api/v1 (Swagger: http://localhost:4000/api/docs)
```

---

## Quality & Verification Commands

```bash
pnpm typecheck   # Type-check all workspace packages & apps
pnpm lint        # Lint web, admin, api
pnpm test        # Run Jest unit & concurrency tests
pnpm build       # Build packages, API, web, and admin
```

---

## Documentation
- [Booking & Locking Workflow](docs/BOOKING_WORKFLOW.md)
- [Deployment, Backups & Recovery](docs/DEPLOYMENT_AND_BACKUP.md)
- [Store Submission & Project Handover](docs/HANDOVER_AND_STORES.md)

---

## Important Scope & Status Notes
- **Payment Gateway:** Configured with a payment-provider abstraction (`RazorpayProvider`) strictly in **Test Mode** until business KYC and client approval.
- **Data & Policies:** Seed script (`apps/api/prisma/seed.ts`) contains development-only illustrative routes and draft cancellation slabs in `system_settings`.
- **Deployment:** Dockerfiles, `docker-compose.yml`, `eas.json`, and GitHub Actions CI are configured; live cloud deployment and app store submissions await client cloud/developer accounts.
