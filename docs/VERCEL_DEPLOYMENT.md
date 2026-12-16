# Deploying Shiv Shakti Travels to Vercel

This monorepo contains three web/backend applications that can each be deployed as their own Vercel project from this single repository:

1. **`apps/api`** (`@shiv-shakti/api`) — NestJS REST API (deployed first so you get its live URL)
2. **`apps/web`** (`@shiv-shakti/web`) — Customer booking website (Next.js 15)
3. **`apps/admin`** (`@shiv-shakti/admin`) — Admin operations console (Next.js 15)

Each app already has a `vercel.json` preconfigured to install from the monorepo root and build its workspace dependencies (`packages/*`) via Turborepo.

---

## Prerequisites

1. **Managed PostgreSQL Database** (e.g., **Neon**, **Supabase**, or **Vercel Postgres / Prisma Postgres**)
   - Copy your PostgreSQL connection string (`DATABASE_URL`).
2. **Optional Managed Redis** (e.g., **Upstash Redis**):
   - If `REDIS_URL` is omitted, `apps/api` automatically falls back to PostgreSQL transactional seat locking + in-memory locks without failing startup.
   - Note: Live SSE (`/api/v1/trips/:id/live-seats`) and BullMQ background notifications require `REDIS_URL` and a long-running Node host (like Railway/Render via `infrastructure/docker/api.Dockerfile`); in Vercel Serverless they are safely skipped.
3. **Git Repository (Recommended):**
   - `.gitignore` and `.vercelignore` are configured so `.env` and `*.zip` are excluded.
   - Push this repo to GitHub/GitLab/Bitbucket (or deploy directly from local with `pnpm dlx vercel`).

---

## Step 1: Initialize & Seed the Production Database

From your local machine (pointing `DATABASE_URL` to your hosted PostgreSQL):

```bash
pnpm install
pnpm db:generate
pnpm --filter @shiv-shakti/api exec prisma migrate deploy
psql "$DATABASE_URL" -f apps/api/prisma/migrations/custom_partial_unique_booking_seats.sql
pnpm db:seed
```

> Make sure to change `INITIAL_ADMIN_EMAIL` / `INITIAL_ADMIN_PASSWORD` in your environment before seeding production, or change the admin password immediately after signing in.

---

## Step 2: Deploy `apps/api` on Vercel

1. In Vercel, click **Add New → Project** and select this repository.
2. Set **Root Directory** to `apps/api` (leave **Framework Preset** as `Other`).
   - `apps/api/vercel.json` automatically configures `installCommand`, `buildCommand`, and rewrites all routes to `api/index.js`.
3. Add **Environment Variables**:
   - `NODE_ENV=production`
   - `DATABASE_URL=<your-hosted-postgresql-url>`
   - `JWT_ACCESS_SECRET=<random-32+-char-secret>`
   - `JWT_REFRESH_SECRET=<random-32+-char-secret>`
   - `TICKET_VERIFICATION_SECRET=<random-32+-char-secret>`
   - `CORS_ORIGINS=https://<your-web-domain>.vercel.app,https://<your-admin-domain>.vercel.app`
   - `PAYMENT_MODE=test` (until Razorpay live KYC is approved)
   - `REDIS_URL=<optional-upstash-redis-url>`
4. Deploy and verify `https://<your-api-domain>.vercel.app/api/v1/health` returns `status: "healthy"`.

---

## Step 3: Deploy `apps/web` (Customer Website) on Vercel

1. Click **Add New → Project** and import the same repository again.
2. Set **Root Directory** to `apps/web` (**Framework Preset**: `Next.js`).
   - `apps/web/vercel.json` automatically builds `packages/*` + `@shiv-shakti/web` via Turborepo.
3. Add **Environment Variables**:
   - `NEXT_PUBLIC_API_URL=https://<your-api-domain>.vercel.app/api/v1`
   - `NEXT_PUBLIC_APP_URL=https://<your-web-domain>.vercel.app`
   - `NEXT_PUBLIC_RAZORPAY_KEY_ID=<your-razorpay-key-id>`
4. Deploy.

---

## Step 4: Deploy `apps/admin` (Admin Console) on Vercel

1. Click **Add New → Project** and import the same repository a third time.
2. Set **Root Directory** to `apps/admin` (**Framework Preset**: `Next.js`).
   - `apps/admin/vercel.json` automatically builds `packages/*` + `@shiv-shakti/admin` via Turborepo.
3. Add **Environment Variables**:
   - `NEXT_PUBLIC_API_URL=https://<your-api-domain>.vercel.app/api/v1`
   - `NEXT_PUBLIC_ADMIN_URL=https://<your-admin-domain>.vercel.app`
4. Deploy, then update `CORS_ORIGINS` on `apps/api` if your final `.vercel.app` or custom domains changed, and redeploy `apps/api`.

---

## Deploying via Vercel CLI (Alternative)

```bash
# Once from repo root
pnpm dlx vercel login

# Deploy each app using its folder as root
cd apps/api && pnpm dlx vercel --prod
cd ../web && pnpm dlx vercel --prod
cd ../admin && pnpm dlx vercel --prod
```
