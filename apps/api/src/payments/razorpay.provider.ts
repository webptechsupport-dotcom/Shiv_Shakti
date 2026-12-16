import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createHmac, randomBytes } from "crypto";

export interface PaymentOrderResult {
  provider: "razorpay";
  mode: "test" | "live";
  providerOrderId: string;
  amountPaise: number;
  currency: string;
  keyId: string;
}

@Injectable()
export class RazorpayProvider {
  constructor(private readonly configService: ConfigService) {}

  async createOrder(
    amountPaise: number,
    receipt: string
  ): Promise<PaymentOrderResult> {
    const mode =
      this.configService.get<string>("paymentMode") === "live" ? "live" : "test";
    const keyId =
      this.configService.get<string>("razorpayKeyId") || "rzp_test_placeholder";

    if (mode === "live") {
      throw new Error(
        "Live payment processing is disabled until business KYC & approval."
      );
    }

    // Test-mode deterministic/sandbox order creation (no production settlement)
    const providerOrderId = `order_test_${randomBytes(6).toString("hex")}_${receipt}`;
    return {
      provider: "razorpay",
      mode: "test",
      providerOrderId,
      amountPaise,
      currency: "INR",
      keyId,
    };
  }

  verifyPaymentSignature(
    providerOrderId: string,
    providerPaymentId: string,
    providerSignature: string
  ): boolean {
    const secret =
      this.configService.get<string>("razorpayKeySecret") ||
      "rzp_test_placeholder_secret";
    const expected = createHmac("sha256", secret)
      .update(`${providerOrderId}|${providerPaymentId}`)
      .digest("hex");
    return expected === providerSignature;
  }

  verifyWebhookSignature(rawBody: string, signature: string): boolean {
    const secret =
      this.configService.get<string>("razorpayWebhookSecret") ||
      "rzp_test_webhook_secret";
    const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
    return expected === signature;
  }
}
