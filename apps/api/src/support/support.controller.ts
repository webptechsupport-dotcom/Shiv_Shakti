import { Body, Controller, Post, UseGuards, UsePipes } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import type { AuthUser } from "@shiv-shakti/types";
import { supportRequestSchema } from "@shiv-shakti/validation";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { OptionalJwtAuthGuard } from "../common/guards/optional-jwt.guard";
import { ZodValidationPipe } from "../common/pipes/zod-validation.pipe";
import { PrismaService } from "../database/prisma.service";

@ApiTags("Support")
@Controller("support")
export class SupportController {
  constructor(private readonly prisma: PrismaService) {}

  @Post()
  @UseGuards(OptionalJwtAuthGuard)
  @UsePipes(new ZodValidationPipe(supportRequestSchema))
  createSupportRequest(
    @Body()
    body: {
      fullName: string;
      email: string;
      mobile: string;
      subject: string;
      message: string;
      bookingPnr?: string;
    },
    @CurrentUser() user?: AuthUser
  ) {
    return this.prisma.supportRequest.create({
      data: {
        userId: user?.id ?? null,
        ...body,
      },
    });
  }
}
