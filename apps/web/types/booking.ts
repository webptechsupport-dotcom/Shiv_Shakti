import type { BoardingDroppingPoint, BusCategory } from "./bus";

export type PassengerGender = "Male" | "Female" | "Other";

export interface PassengerDetail {
  seatId: string;
  seatNumber: string;
  seatFare: number;
  fullName: string;
  age: number;
  gender: PassengerGender;
  mobile: string;
  email: string;
}

export type PaymentMethod = "upi" | "card-credit" | "card-debit" | "netbanking";
export type BookingStatus = "Upcoming" | "Completed" | "Cancelled";
export type RefundStatus =
  | "None"
  | "Simulated Processing"
  | "Simulated Refund Issued";

export interface BookingRecord {
  pnr: string;
  createdAt: string;
  scheduleId: string;
  busName: string;
  busCategory: BusCategory;
  originId: string;
  originName: string;
  destinationId: string;
  destinationName: string;
  journeyDate: string; // YYYY-MM-DD
  departureTime: string;
  arrivalTime: string;
  duration: string;
  seatNumbers: string[];
  passengers: PassengerDetail[];
  boardingPoint: BoardingDroppingPoint;
  droppingPoint: BoardingDroppingPoint;
  baseFare: number;
  taxes: number;
  totalFare: number;
  paymentMethod: PaymentMethod;
  paymentStatus: "Simulated Paid";
  bookingStatus: BookingStatus;
  refundStatus: RefundStatus;
  cancelledAt?: string;
  isDemo: true;
}
