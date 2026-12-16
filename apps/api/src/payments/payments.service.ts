import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { PaymentStatus } from "@prisma/client";
import { createHash } from "crypto";
import { BookingsService } from "../bookings/bookings.service";
import { PrismaService } from "../database/prisma.service";
import { SeatHoldsService } from "../seats/seat-holds.service";
import { RazorpayProvider } from "./razorpay.provider";

@Injectable()
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly razorpay: RazorpayProvider,
    private readonly bookingsService: BookingsService,
    private readonly seatHoldsService: SeatHoldsService
  ) {}

  async createOrder(bookingId: string, idempotencyKey?: string) {
    if (idempotencyKey) {
      const existing = await this.prisma.payment.findUnique({
        where: { idempotencyKey },
      });
      if (existing) {
        return {
          paymentId: existing.id,
          provider: existing.provider,
          mode: existing.mode,
          providerOrderId: existing.providerOrderId,
          amountPaise: existing.amountPaise,
          currency: existing.currency,
          keyId: process.env.RAZORPAY_KEY_ID || "rzp_test_placeholder",
        };
      }
    }

    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
    });
    if (!booking) throw new NotFoundException("Booking not found.");

    const order = await this.razorpay.createOrder(
      booking.totalFarePaise,
      booking.pnr
    );

    const payment = await this.prisma.payment.create({
      data: {
        bookingId: booking.id,
        provider: order.provider,
        mode: order.mode,
        providerOrderId: order.providerOrderId,
        idempotencyKey,
        amountPaise: order.amountPaise,
        currency: order.currency,
        status: PaymentStatus.CREATED,
      },
    });

    return {
      paymentId: payment.id,
      ...order,
    };
  }

  async verifyClientCallback(body: {
    bookingId: string;
    providerOrderId: string;
    providerPaymentId: string;
    providerSignature: string;
  }) {
    const valid = this.razorpay.verifyPaymentSignature(
      body.providerOrderId,
      body.providerPaymentId,
      body.providerSignature
    );
    if (!valid) {
      throw new UnauthorizedException("Invalid payment signature.");
    }

    const payment = await this.prisma.payment.findUnique({
      where: { providerOrderId: body.providerOrderId },
    });
    if (!payment || payment.bookingId !== body.bookingId) {
      throw new BadRequestException("Payment order mismatch.");
    }

    if (payment.status !== PaymentStatus.CAPTURED) {
      await this.prisma.payment.update({
        where: { id: payment.id },
        data: {
          providerPaymentId: body.providerPaymentId,
          providerSignature: body.providerSignature,
          status: PaymentStatus.CAPTURED,
        },
      });
    }

    return this.bookingsService.confirmBookingAfterPayment(
      payment.bookingId,
      payment.id
    );
  }

  async simulateTestPayment(body: {
    bookingId: string;
    providerOrderId: string;
    method?: string;
    simulateFailure?: boolean;
  }) {
    if ((process.env.PAYMENT_MODE || "test") === "live") {
      throw new UnauthorizedException(
        "Test payment simulation is disabled in live mode."
      );
    }

    const payment = await this.prisma.payment.findUnique({
      where: { providerOrderId: body.providerOrderId },
      include: { booking: true },
    });
    if (!payment || payment.bookingId !== body.bookingId) {
      throw new BadRequestException("Payment order mismatch.");
    }

    if (body.simulateFailure) {
      await this.prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: PaymentStatus.FAILED,
          failureReason: "Simulated test payment failure",
        },
      });
      if (payment.booking.seatHoldId) {
        await this.seatHoldsService.releaseHold(payment.booking.seatHoldId);
      }
      throw new BadRequestException("Simulated test payment failed.");
    }

    const testPaymentId = `pay_test_${Date.now()}`;
    await this.prisma.payment.update({
      where: { id: payment.id },
      data: {
        providerPaymentId: testPaymentId,
        method: body.method || "upi",
        status: PaymentStatus.CAPTURED,
      },
    });

    return this.bookingsService.confirmBookingAfterPayment(
      payment.bookingId,
      payment.id
    );
  }

  async handleWebhook(
    rawBody: string,
    signature: string | undefined,
    eventIdHeader: string | undefined
  ) {
    if (!signature || !this.razorpay.verifyWebhookSignature(rawBody, signature)) {
      throw new UnauthorizedException("Invalid webhook signature.");
    }

    const payload = JSON.parse(rawBody) as {
      event: string;
      payload?: {
        payment?: {
          entity?: { id: string; order_id: string; method?: string; error_description?: string };
        };
      };
    };

    const providerEventId =
      eventIdHeader ||
      createHash("sha256").update(rawBody).digest("hex");

    // Duplicate webhook protection
    const existingEvent = await this.prisma.paymentWebhookEvent.findUnique({
      where: { providerEventId },
    });
    if (existingEvent) {
      return { deduplicated: true };
    }

    const entity = payload.payload?.payment?.entity;
    const payment = entity?.order_id
      ? await this.prisma.payment.findUnique({
          where: { providerOrderId: entity.order_id },
          include: { booking: true },
        })
      : null;

    await this.prisma.paymentWebhookEvent.create({
      data: {
        paymentId: payment?.id,
        provider: "razorpay",
        providerEventId,
        eventType: payload.event,
        payloadHash: createHash("sha256").update(rawBody).digest("hex"),
        rawPayload: payload as object,
        processed: true,
        processedAt: new Date(),
      },
    });

    if (!payment || !entity) return { received: true };

    if (payload.event === "payment.captured") {
      await this.prisma.payment.update({
        where: { id: payment.id },
        data: {
          providerPaymentId: entity.id,
          method: entity.method,
          status: PaymentStatus.CAPTURED,
        },
      });
      await this.bookingsService.confirmBookingAfterPayment(
        payment.bookingId,
        payment.id
      );
    } else if (payload.event === "payment.failed") {
      await this.prisma.payment.update({
        where: { id: payment.id },
        data: {
          providerPaymentId: entity.id,
          status: PaymentStatus.FAILED,
          failureReason: entity.error_description || "Payment failed",
        },
      });
      // Release hold so seats do not remain locked on failure
      if (payment.booking.seatHoldId) {
        await this.seatHoldsService.releaseHold(payment.booking.seatHoldId);
      }
    }

    return { received: true };
  }
}
