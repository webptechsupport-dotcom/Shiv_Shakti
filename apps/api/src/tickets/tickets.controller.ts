import { Controller, Get, Param, Res } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import type { Response } from "express";
import { TicketsService } from "./tickets.service";

@ApiTags("Tickets")
@Controller("tickets")
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Get(":pnr")
  getByPnr(@Param("pnr") pnr: string) {
    return this.ticketsService.getByPnr(pnr);
  }

  @Get(":pnr/download")
  async download(@Param("pnr") pnr: string, @Res() res: Response) {
    const buffer = await this.ticketsService.generatePdfBuffer(pnr);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${pnr}-ticket.pdf"`
    );
    res.send(buffer);
  }

  @Get("verify/:token")
  verify(@Param("token") token: string) {
    return this.ticketsService.verifyToken(token);
  }
}
