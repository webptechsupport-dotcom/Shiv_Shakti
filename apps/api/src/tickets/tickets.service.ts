import { Injectable, NotFoundException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createHmac } from "crypto";
import { jsPDF } from "jspdf";
import { PrismaService } from "../database/prisma.service";

@Injectable()
export class TicketsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService
  ) {}

  signVerificationToken(pnr: string, bookingId: string): string {
    const secret =
      this.configService.get<string>("ticketVerificationSecret") ||
      "dev_ticket_hmac_secret";
    return createHmac("sha256", secret)
      .update(`${pnr}:${bookingId}`)
      .digest("hex")
      .slice(0, 24);
  }

  async getByPnr(pnr: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { pnr },
      include: {
        trip: {
          include: {
            bus: { include: { busType: true } },
            route: { include: { originCity: true, destinationCity: true } },
          },
        },
        boardingStop: true,
        droppingStop: true,
        passengers: true,
        bookingSeats: true,
        ticket: true,
      },
    });
    if (!booking) throw new NotFoundException("Ticket not found.");
    return booking;
  }

  async verifyToken(token: string) {
    const ticket = await this.prisma.ticket.findUnique({
      where: { verificationToken: token },
      include: {
        booking: {
          include: {
            trip: {
              include: {
                route: { include: { originCity: true, destinationCity: true } },
              },
            },
            bookingSeats: true,
          },
        },
      },
    });
    if (!ticket) {
      return { valid: false };
    }
    return {
      valid: ticket.booking.status === "CONFIRMED",
      pnr: ticket.pnr,
      status: ticket.booking.status,
      route: `${ticket.booking.trip.route.originCity.name} -> ${ticket.booking.trip.route.destinationCity.name}`,
      departureAt: ticket.booking.trip.departureAt.toISOString(),
      seats: ticket.booking.bookingSeats.map((s) => s.seatNumber),
    };
  }

  async generatePdfBuffer(pnr: string): Promise<Buffer> {
    const b = await this.getByPnr(pnr);
    const doc = new jsPDF({ unit: "mm", format: "a4" });

    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 210, 40, "F");
    doc.setFillColor(249, 115, 22);
    doc.rect(0, 40, 210, 2.5, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("SHIV SHAKTI TRAVELS", 16, 19);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("Every Journey Begins With Trust.", 16, 27);
    doc.setFont("helvetica", "bold");
    doc.text(`PNR: ${b.pnr}`, 145, 22);

    doc.setTextColor(30, 41, 59);
    doc.setFontSize(13);
    doc.text(
      `${b.trip.route.originCity.name} -> ${b.trip.route.destinationCity.name}`,
      16,
      58
    );

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`Coach: ${b.trip.bus.name} (${b.trip.bus.busType.name})`, 16, 68);
    doc.text(`Departure: ${b.trip.departureAt.toISOString()}`, 16, 75);
    doc.text(`Boarding: ${b.boardingStop.name}`, 16, 82);
    doc.text(`Dropping: ${b.droppingStop.name}`, 16, 89);
    doc.text(
      `Seats: ${b.bookingSeats.map((s) => s.seatNumber).join(", ")}`,
      16,
      96
    );
    doc.text(
      `Total Fare: INR ${(b.totalFarePaise / 100).toFixed(0)} (${b.paymentStatus})`,
      16,
      103
    );

    let y = 118;
    doc.setFont("helvetica", "bold");
    doc.text("Passengers:", 16, y);
    y += 7;
    doc.setFont("helvetica", "normal");
    b.passengers.forEach((p) => {
      doc.text(`${p.seatNumber} — ${p.fullName} (${p.age}, ${p.gender})`, 16, y);
      y += 6;
    });

    if (b.ticket) {
      doc.setFontSize(8.5);
      doc.text(
        `Verification Ref: ${b.ticket.verificationToken}`,
        16,
        275
      );
    }

    const arrayBuf = doc.output("arraybuffer");
    return Buffer.from(arrayBuf);
  }
}
