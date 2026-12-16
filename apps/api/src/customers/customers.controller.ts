import { Body, Controller, Get, Patch, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import type { AuthUser } from "@shiv-shakti/types";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { PrismaService } from "../database/prisma.service";

@ApiTags("Customers")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("customers")
export class CustomersController {
  constructor(private readonly prisma: PrismaService) {}

  @Get("me")
  async getMe(@CurrentUser() user: AuthUser) {
    const record = await this.prisma.user.findUnique({
      where: { id: user.id },
      include: { customerProfile: true },
    });
    return {
      ...user,
      profile: record?.customerProfile ?? null,
    };
  }

  @Patch("me")
  async updateMe(
    @CurrentUser() user: AuthUser,
    @Body()
    body: {
      fullName?: string;
      city?: string;
      address?: string;
      emergencyName?: string;
      emergencyPhone?: string;
    }
  ) {
    if (body.fullName) {
      await this.prisma.user.update({
        where: { id: user.id },
        data: { fullName: body.fullName },
      });
    }
    const profile = await this.prisma.customerProfile.upsert({
      where: { userId: user.id },
      update: {
        city: body.city,
        address: body.address,
        emergencyName: body.emergencyName,
        emergencyPhone: body.emergencyPhone,
      },
      create: {
        userId: user.id,
        city: body.city,
        address: body.address,
        emergencyName: body.emergencyName,
        emergencyPhone: body.emergencyPhone,
      },
    });
    return profile;
  }

  @Post("device-tokens")
  async registerDeviceToken(
    @CurrentUser() user: AuthUser,
    @Body() body: { token: string; platform: "ios" | "android" }
  ) {
    return this.prisma.deviceToken.upsert({
      where: { token: body.token },
      update: { userId: user.id, platform: body.platform },
      create: { userId: user.id, token: body.token, platform: body.platform },
    });
  }
}
