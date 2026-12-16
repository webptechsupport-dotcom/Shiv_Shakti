import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  Param,
  Post,
  UseGuards,
  UsePipes,
} from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import type { AuthUser } from "@shiv-shakti/types";
import { createSeatHoldSchema } from "@shiv-shakti/validation";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { OptionalJwtAuthGuard } from "../common/guards/optional-jwt.guard";
import { ZodValidationPipe } from "../common/pipes/zod-validation.pipe";
import { SeatHoldsService } from "./seat-holds.service";

@ApiTags("Seat Holds")
@Controller("seat-holds")
export class SeatHoldsController {
  constructor(private readonly seatHoldsService: SeatHoldsService) {}

  @Post()
  @UseGuards(OptionalJwtAuthGuard)
  @UsePipes(new ZodValidationPipe(createSeatHoldSchema))
  createHold(
    @Body()
    body: { tripId: string; tripSeatIds: string[]; discountCode?: string },
    @CurrentUser() user?: AuthUser,
    @Headers("idempotency-key") idempotencyKey?: string
  ) {
    return this.seatHoldsService.createHold(body, user?.id, idempotencyKey);
  }

  @Get(":id")
  getHold(@Param("id") id: string) {
    return this.seatHoldsService.getHold(id);
  }

  @Delete(":id")
  releaseHold(@Param("id") id: string) {
    return this.seatHoldsService.releaseHold(id);
  }
}
