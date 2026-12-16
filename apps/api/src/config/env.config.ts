export const envConfig = () => ({
  nodeEnv: process.env.NODE_ENV || "development",
  port: parseInt(process.env.API_PORT || "4000", 10),
  apiPrefix: process.env.API_PREFIX || "/api/v1",
  corsOrigins: (
    process.env.CORS_ORIGINS || "http://localhost:3000,http://localhost:3001"
  )
    .split(",")
    .map((s) => s.trim()),
  jwtAccessSecret:
    process.env.JWT_ACCESS_SECRET || "dev_access_secret_change_in_prod_32chars",
  jwtRefreshSecret:
    process.env.JWT_REFRESH_SECRET ||
    "dev_refresh_secret_change_in_prod_32chars",
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "15m",
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
  ticketVerificationSecret:
    process.env.TICKET_VERIFICATION_SECRET ||
    "dev_ticket_hmac_secret_change_in_prod",
  redisUrl: process.env.REDIS_URL || "redis://localhost:6379",
  seatHoldTtlSeconds: parseInt(process.env.SEAT_HOLD_TTL_SECONDS || "600", 10),
  maxSeatsPerBooking: parseInt(process.env.MAX_SEATS_PER_BOOKING || "6", 10),
  paymentProvider: process.env.PAYMENT_PROVIDER || "razorpay",
  paymentMode: process.env.PAYMENT_MODE || "test",
  razorpayKeyId: process.env.RAZORPAY_KEY_ID || "rzp_test_placeholder_key",
  razorpayKeySecret:
    process.env.RAZORPAY_KEY_SECRET || "rzp_test_placeholder_secret",
  razorpayWebhookSecret:
    process.env.RAZORPAY_WEBHOOK_SECRET || "rzp_test_webhook_secret",
});
