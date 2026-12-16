import { jsPDF } from "jspdf";
import type { BookingRecord } from "@/types";
import { formatDisplayDate, formatTime12h } from "@/lib/utils";

export function downloadTicketPdf(booking: BookingRecord): void {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  // Top Midnight Navy Brand Header
  doc.setFillColor(11, 19, 36);
  doc.rect(0, 0, 210, 42, "F");

  doc.setFillColor(255, 107, 0);
  doc.rect(0, 42, 210, 2.5, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("SHIV SHAKTI TRAVELS", 16, 20);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(255, 179, 102);
  doc.text("EVERY JOURNEY BEGINS WITH TRUST", 16, 27);

  doc.setTextColor(226, 232, 240);
  doc.setFontSize(9);
  doc.text("DEMONSTRATION E-TICKET (POC)", 140, 20);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(255, 255, 255);
  doc.text(`PNR: ${booking.pnr}`, 140, 28);

  // Demonstration Disclaimer Banner
  doc.setFillColor(255, 243, 235);
  doc.roundedRect(14, 50, 182, 12, 2, 2, "F");
  doc.setTextColor(180, 70, 0);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text(
    "DEMONSTRATION TICKET ONLY — NOT VALID FOR ACTUAL TRAVEL OR COMMERCIAL BOARDING",
    105,
    57.5,
    { align: "center" }
  );

  // Route & Schedule Card
  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, 68, 182, 46, 3, 3, "FD");

  doc.setTextColor(100, 116, 139);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.text("DEPARTURE", 22, 78);
  doc.text("DURATION", 95, 78);
  doc.text("ARRIVAL", 150, 78);

  doc.setTextColor(11, 19, 36);
  doc.setFontSize(15);
  doc.text(booking.originName, 22, 86);
  doc.text(booking.destinationName, 150, 86);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(255, 107, 0);
  doc.text(formatTime12h(booking.departureTime), 22, 93);
  doc.text(formatTime12h(booking.arrivalTime), 150, 93);
  doc.setTextColor(100, 116, 139);
  doc.text(booking.duration, 95, 86);

  doc.setFontSize(9);
  doc.setTextColor(17, 24, 39);
  doc.text(`Journey Date: ${formatDisplayDate(booking.journeyDate)}`, 22, 104);
  doc.text(`Coach: ${booking.busName}`, 22, 110);
  doc.text(`Seats: ${booking.seatNumbers.join(", ")}`, 150, 104);
  doc.text(`Status: ${booking.bookingStatus}`, 150, 110);

  // Boarding & Dropping
  doc.setTextColor(11, 19, 36);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Boarding & Dropping Details", 14, 126);

  doc.setDrawColor(226, 232, 240);
  doc.line(14, 129, 196, 129);

  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text("BOARDING POINT", 14, 137);
  doc.text("DROPPING POINT", 110, 137);

  doc.setFont("helvetica", "bold");
  doc.setTextColor(17, 24, 39);
  doc.text(`${booking.boardingPoint.name} (${formatTime12h(booking.boardingPoint.time)})`, 14, 143);
  doc.text(`${booking.droppingPoint.name} (${formatTime12h(booking.droppingPoint.time)})`, 110, 143);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(booking.boardingPoint.landmark, 14, 149);
  doc.text(booking.droppingPoint.landmark, 110, 149);

  // Passenger Details
  let y = 164;
  doc.setTextColor(11, 19, 36);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Passenger Information", 14, y);
  doc.line(14, y + 3, 196, y + 3);
  y += 10;

  doc.setFillColor(241, 245, 249);
  doc.rect(14, y - 5, 182, 8, "F");
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text("SEAT", 18, y);
  doc.text("PASSENGER NAME", 40, y);
  doc.text("AGE / GENDER", 112, y);
  doc.text("CONTACT", 150, y);
  y += 8;

  doc.setFont("helvetica", "normal");
  doc.setTextColor(17, 24, 39);
  booking.passengers.forEach((p) => {
    doc.text(p.seatNumber, 18, y);
    doc.text(p.fullName, 40, y);
    doc.text(`${p.age} yrs / ${p.gender}`, 112, y);
    doc.text(p.mobile, 150, y);
    y += 7;
  });

  // Fare Breakdown
  y += 6;
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, y, 182, 34, 3, 3, "S");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(11, 19, 36);
  doc.text("Fare & Simulated Payment Summary", 20, y + 9);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(`Base Fare (${booking.seatNumbers.length} seat/s):`, 20, y + 17);
  doc.text(`INR ${booking.baseFare}`, 160, y + 17);
  doc.text("Demonstration Taxes (5%):", 20, y + 23);
  doc.text(`INR ${booking.taxes}`, 160, y + 23);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(255, 107, 0);
  doc.text(`Total Payable (${booking.paymentStatus}):`, 20, y + 30);
  doc.text(`INR ${booking.totalFare}`, 160, y + 30);

  // Footer
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(
    "Generated by SHIV SHAKTI TRAVELS POC Application • Proof of Concept demonstration ticket.",
    105,
    282,
    { align: "center" }
  );

  doc.save(`${booking.pnr}-ShivShaktiTravels-DemoTicket.pdf`);
}
