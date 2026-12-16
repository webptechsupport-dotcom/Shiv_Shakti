import { createHmac } from "crypto";
import { createSeatLayoutSchema } from "@shiv-shakti/validation";
import { formatPaiseToINR } from "@shiv-shakti/config";
import { ConfigService } from "@nestjs/config";
import { RazorpayProvider } from "../payments/razorpay.provider";
import { TicketsService } from "../tickets/tickets.service";
import { RedisService } from "../redis/redis.service";

describe("Shiv Shakti Travels — Critical Booking Engine & Security Tests", () => {
  it("formats integer minor currency units (paise) accurately without floating-point drift", () => {
    expect(formatPaiseToINR(149900)).toBe("₹1,499");
    expect(formatPaiseToINR(54900)).toBe("₹549");
  });

  it("rejects duplicate seat numbers in visual seat layout validation", () => {
    const res = createSeatLayoutSchema.safeParse({
      name: "Invalid Layout",
      layoutType: "2x2-seater",
      rowsLower: 2,
      colsLower: 2,
      rowsUpper: 0,
      colsUpper: 0,
      aisleAfterCol: 1,
      seats: [
        {
          seatNumber: "A1",
          deck: "LOWER",
          rowIndex: 0,
          colIndex: 0,
          seatType: "SEATER",
          isWindow: true,
          isLadiesOnly: false,
          priceMultiplierBps: 10000,
        },
        {
          seatNumber: "a1",
          deck: "LOWER",
          rowIndex: 0,
          colIndex: 1,
          seatType: "SEATER",
          isWindow: false,
          isLadiesOnly: false,
          priceMultiplierBps: 10000,
        },
      ],
    });
    expect(res.success).toBe(false);
  });

  it("verifies Razorpay payment & webhook HMAC signatures deterministically", () => {
    const config = new ConfigService({
      razorpayKeySecret: "test_secret_123",
      razorpayWebhookSecret: "webhook_secret_456",
      paymentMode: "test",
    });
    const provider = new RazorpayProvider(config);

    const orderId = "order_test_abc";
    const paymentId = "pay_test_xyz";
    const validSig = createHmac("sha256", "test_secret_123")
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    expect(provider.verifyPaymentSignature(orderId, paymentId, validSig)).toBe(
      true
    );
    expect(
      provider.verifyPaymentSignature(orderId, paymentId, "tampered_sig")
    ).toBe(false);

    const rawBody = JSON.stringify({ event: "payment.captured" });
    const validWebhookSig = createHmac("sha256", "webhook_secret_456")
      .update(rawBody)
      .digest("hex");
    expect(provider.verifyWebhookSignature(rawBody, validWebhookSig)).toBe(
      true
    );
    expect(provider.verifyWebhookSignature(rawBody, "bad")).toBe(false);
  });

  it("rolls back acquired Redis locks if a concurrent customer holds one of the seats", async () => {
    process.env.SKIP_DB_CONNECT = "true";
    const config = new ConfigService({ redisUrl: "redis://localhost:6379" });
    const redisService = new RedisService(config);

    const mockStore = new Map<string, string>();
    mockStore.set("lock:trip:t1:seat:s2", "other_customer_token");

    const delSpy = jest.fn(async (...keys: string[]) => {
      keys.forEach((k) => mockStore.delete(k));
      return keys.length;
    });

    (redisService as unknown as { isRedisAvailable: boolean }).isRedisAvailable = true;
    (redisService as unknown as { client: unknown }).client = {
      set: jest.fn(async (key: string, val: string) => {
        if (mockStore.has(key)) return null;
        mockStore.set(key, val);
        return "OK";
      }),
      del: delSpy,
      quit: jest.fn(),
    };

    // Concurrent acquisition of [s1, s2] fails on s2 and must roll back s1
    const ok = await redisService.acquireSeatLocks(
      "t1",
      ["s1", "s2"],
      "customer_a_token",
      600
    );

    expect(ok).toBe(false);
    expect(delSpy).toHaveBeenCalledWith("lock:trip:t1:seat:s1");
    expect(mockStore.has("lock:trip:t1:seat:s1")).toBe(false);
    expect(mockStore.get("lock:trip:t1:seat:s2")).toBe("other_customer_token");
  });

  it("signs non-PII ticket verification tokens deterministically", () => {
    const config = new ConfigService({
      ticketVerificationSecret: "ticket_secret_999",
    });
    const tickets = new TicketsService(null as never, config);
    const t1 = tickets.signVerificationToken("SST-1234", "booking-1");
    const t2 = tickets.signVerificationToken("SST-1234", "booking-1");
    expect(t1).toBe(t2);
    expect(t1.length).toBe(24);
  });
});
