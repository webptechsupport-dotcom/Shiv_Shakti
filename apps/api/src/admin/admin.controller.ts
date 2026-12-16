import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Res,
  UseGuards,
  UsePipes,
} from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { BusOperationalStatus } from "@prisma/client";
import type { AuthUser } from "@shiv-shakti/types";
import { createSeatLayoutSchema } from "@shiv-shakti/validation";
import type { Response } from "express";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { RequirePermissions } from "../common/decorators/permissions.decorator";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { PermissionsGuard } from "../common/guards/permissions.guard";
import { ZodValidationPipe } from "../common/pipes/zod-validation.pipe";
import { AdminService } from "./admin.service";

@ApiTags("Admin")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller("admin")
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get("dashboard")
  @RequirePermissions("dashboard:read")
  getDashboard() {
    return this.adminService.getDashboardMetrics();
  }

  @Get("buses")
  @RequirePermissions("buses:read")
  listBuses() {
    return this.adminService.listBuses();
  }

  @Post("buses")
  @RequirePermissions("buses:write")
  createBus(
    @CurrentUser() user: AuthUser,
    @Body()
    body: {
      name: string;
      registrationNumber: string;
      busTypeId: string;
      seatLayoutId: string;
      capacity: number;
      imageUrl?: string;
      amenityIds?: string[];
    }
  ) {
    return this.adminService.createBus(user.id, body);
  }

  @Patch("buses/:id")
  @RequirePermissions("buses:write")
  updateBus(
    @CurrentUser() user: AuthUser,
    @Param("id") id: string,
    @Body()
    body: {
      name?: string;
      status?: BusOperationalStatus;
      isEnabled?: boolean;
      seatLayoutId?: string;
      imageUrl?: string;
    }
  ) {
    return this.adminService.updateBus(user.id, id, body);
  }

  @Get("seat-layouts")
  @RequirePermissions("buses:read")
  listSeatLayouts() {
    return this.adminService.listSeatLayouts();
  }

  @Post("seat-layouts")
  @RequirePermissions("layouts:write")
  @UsePipes(new ZodValidationPipe(createSeatLayoutSchema))
  createSeatLayout(
    @CurrentUser() user: AuthUser,
    @Body()
    body: {
      name: string;
      layoutType: string;
      rowsLower: number;
      colsLower: number;
      rowsUpper: number;
      colsUpper: number;
      aisleAfterCol: number;
      seats: Array<{
        seatNumber: string;
        deck: "LOWER" | "UPPER";
        rowIndex: number;
        colIndex: number;
        seatType: "SEATER" | "SEMI_SLEEPER" | "SLEEPER";
        isWindow: boolean;
        isLadiesOnly: boolean;
        priceMultiplierBps: number;
      }>;
    }
  ) {
    return this.adminService.createSeatLayout(user.id, body);
  }

  @Get("routes")
  @RequirePermissions("buses:read")
  listRoutes() {
    return this.adminService.listRoutes();
  }

  @Post("routes")
  @RequirePermissions("routes:write")
  createRoute(
    @CurrentUser() user: AuthUser,
    @Body()
    body: {
      name: string;
      originCityId: string;
      destinationCityId: string;
      distanceKm: number;
      estimatedMinutes: number;
    }
  ) {
    return this.adminService.createRoute(user.id, body);
  }

  @Get("schedules")
  @RequirePermissions("buses:read")
  listSchedules() {
    return this.adminService.listSchedules();
  }

  @Post("schedules")
  @RequirePermissions("schedules:write")
  createSchedule(
    @CurrentUser() user: AuthUser,
    @Body()
    body: {
      routeId: string;
      busId: string;
      departureTimeIst: string;
      durationMinutes: number;
      baseFarePaise: number;
      daysOfWeek: number[];
      journeyDatesToMaterialize?: string[];
    }
  ) {
    return this.adminService.createSchedule(user.id, body);
  }

  @Get("bookings")
  @RequirePermissions("bookings:read")
  listBookings(
    @Query("page") page?: string,
    @Query("limit") limit?: string,
    @Query("pnr") pnr?: string
  ) {
    return this.adminService.listBookings(
      Number(page) || 1,
      Number(limit) || 25,
      pnr
    );
  }

  @Post("refunds/:id/process")
  @RequirePermissions("refunds:write")
  processRefund(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.adminService.processRefund(user.id, id);
  }

  @Get("reports")
  @RequirePermissions("reports:read")
  async exportReports(@Res() res: Response) {
    const csv = await this.adminService.generateBookingsCsvReport();
    res.setHeader("Content-Type", "text/csv");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="shiv-shakti-bookings-report.csv"'
    );
    res.send(csv);
  }

  @Get("audit-logs")
  @RequirePermissions("audit:read")
  listAuditLogs() {
    return this.adminService.listAuditLogs();
  }
}
