# Deployment, Backups & Recovery Guide

## 1. Environments
- **Development:** Local Docker Compose (`postgres:16-alpine`, `redis:7-alpine`, `minio`) + `pnpm dev`.
- **Testing:** Isolated test DB & Redis in GitHub Actions (`.github/workflows/ci.yml`).
- **Staging:** Cloud deployment with `PAYMENT_MODE=test` (Razorpay Test Mode).
- **Production:** Locked environment secrets, HTTPS/TLS termination via reverse proxy/ALB, and `PAYMENT_MODE=live` **only after explicit client KYC & business sign-off**.

## 2. Database Migrations & Rollback
```bash
# Generate Prisma Client
pnpm db:generate

# Apply migrations safely in staging/production
pnpm --filter @shiv-shakti/api exec prisma migrate deploy

# Apply partial unique index for active seat reservations
psql "$DATABASE_URL" -f apps/api/prisma/migrations/custom_partial_unique_booking_seats.sql
```

## 3. PostgreSQL Backup & Restore
```bash
# Daily encrypted logical backup (cron / managed RDS snapshot)
pg_dump "$DATABASE_URL" --format=custom --file="sst_backup_$(date +%F).dump"

# Restore into clean database
pg_restore --clean --if-exists --dbname="$DATABASE_URL" sst_backup_YYYY-MM-DD.dump
```

## 4. Deployment Rollback
- Tag Docker images with Git commit SHA (`api:<sha>`, `web:<sha>`, `admin:<sha>`).
- Roll back by re-pointing the container service to the previous healthy SHA tag and verifying `/api/v1/health`.
