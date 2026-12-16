import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import type { RawBodyRequest } from "@nestjs/common";
import type { Request } from "express";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { OptionalJwtAuthGuard } from "../common/guards/optional-jwt.guard";
import { PrismaService } from "../database/prisma.service";
import { PaymentsService } from "./payments.service";

@ApiTags("Payments & Refunds")
@Controller()
export class PaymentsController {
  constructor(
    private readonly paymentsService: PaymentsService,
    private readonly prisma: PrismaService
  ) {}

  @Post("payments/create-order")
  @UseGuards(OptionalJwtAuthGuard)
  createOrder(
    @Body() body: { bookingId: string },
    @Headers("idempotency-key") idempotencyKey?: string
  ) {
    return this.paymentsService.createOrder(body.bookingId, idempotencyKey);
  }

  @Post("payments/verify")
  @UseGuards(OptionalJwtAuthGuard)
  verify(
    @Body()
    body: {
      bookingId: string;
      providerOrderId: string;
      providerPaymentId: string;
      providerSignature: string;
    }
  ) {
    return this.paymentsService.verifyClientCallback(body);
  }

  @Post("payments/simulate-test")
  @UseGuards(OptionalJwtAuthGuard)
  simulateTestPayment(
    @Body()
    body: {
      bookingId: string;
      providerOrderId: string;
      method?: string;
      simulateFailure?: boolean;
    }
  ) {
    return this.paymentsService.simulateTestPayment(body);
  }

  @Post("payments/webhook")
  webhook(
    @Req() req: RawBodyRequest<Request>,
    @Headers("x-razorpay-signature") signature?: string,
    @Headers("x-razorpay-event-id") eventId?: string
  ) {
    const rawBody = req.rawBody
      ? req.rawBody.toString("utf8")
      : JSON.stringify(req.body);
    return this.paymentsService.handleWebhook(rawBody, signature, eventId);
  }

  @Get("refunds/:id")
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  getRefund(@Param("id") id: string) {
    return this.prisma.refund.findUnique({ where: { id } });
  }
}
