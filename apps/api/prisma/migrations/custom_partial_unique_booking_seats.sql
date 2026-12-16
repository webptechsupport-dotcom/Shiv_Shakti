-- Enforce single active confirmed/pending booking per trip seat at the PostgreSQL level
CREATE UNIQUE INDEX IF NOT EXISTS "booking_seats_active_trip_seat_uq"
ON "booking_seats" ("tripSeatId")
WHERE "isActive" = true;
