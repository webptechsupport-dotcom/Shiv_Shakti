import { Module } from "@nestjs/common";
import { SeatsModule } from "../seats/seats.module";
import { PaymentsController } from "./payments.controller";
import { PaymentsService } from "./payments.service";
import { RazorpayProvider } from "./razorpay.provider";

@Module({
  imports: [SeatsModule],
  controllers: [PaymentsController],
  providers: [PaymentsService, RazorpayProvider],
  exports: [PaymentsService, RazorpayProvider],
})
export class PaymentsModule {}
