# End-to-End Booking, Seat Locking & Reconciliation Workflow

1. **Trip Search (`GET /api/v1/trips/search`)**: Queries PostgreSQL `trips` and available `trip_seats` counts for the requested origin, destination, and `Asia/Kolkata` journey date.
2. **Seat Selection & Live Sync (`GET /api/v1/trips/:id/seats` & `SSE /api/v1/trips/:id/live-seats`)**: Renders `LOWER`/`UPPER` decks with live `AVAILABLE`, `LOCKED`, `BOOKED`, and `BLOCKED` states.
3. **Atomic Seat Hold (`POST /api/v1/seat-holds`)**:
   - Acquires multi-seat Redis `SET NX EX 600` locks atomically (rolling back on conflict).
   - Marks `trip_seats` as `LOCKED` inside a PostgreSQL transaction and calculates authoritative fares in integer paise.
4. **Booking Creation (`POST /api/v1/bookings`)**: Validates hold token ownership in both PostgreSQL and Redis lock keys, creates `PENDING_PAYMENT` booking + passenger rows idempotently.
5. **Payment & Webhook Verification (`POST /api/v1/payments/create-order`, `/verify`, `/webhook`)**:
   - Never trusts frontend success callbacks without server HMAC signature verification.
   - Deduplicates webhook deliveries via `payment_webhook_events.providerEventId`.
   - On `payment.captured`: confirms booking, inserts `booking_seats` (guarded by partial unique index), generates `Ticket` with signed verification token, and queues BullMQ notifications.
   - On late payment after hold expiry where seats were already taken: marks booking `RECONCILIATION_REQUIRED` and creates an automatic `Refund` record (`REQUESTED`).
   - On `payment.failed`: releases Redis and PostgreSQL locks immediately.
