"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  BoardingDroppingPoint,
  BookingRecord,
  BusSchedule,
  PassengerDetail,
  PaymentMethod,
  SeatDefinition,
} from "@/types";
import {
  DEMO_TAX_RATE,
  MAX_SEATS_PER_BOOKING,
  RESERVATION_TIMEOUT_SECONDS,
  STORAGE_KEYS,
} from "@/lib/constants";
import { generateDemoPNR, getTodayISO } from "@/lib/utils";
import { bookingService } from "@/services";

interface BookingState {
  schedule: BusSchedule | null;
  journeyDate: string;
  selectedSeats: SeatDefinition[];
  boardingPoint: BoardingDroppingPoint | null;
  droppingPoint: BoardingDroppingPoint | null;
  passengers: PassengerDetail[];
  acceptedTerms: boolean;
  paymentMethod: PaymentMethod;
  reservationExpiresAt: number | null;
  lastConfirmedBooking: BookingRecord | null;

  // Live API Identifiers (PostgreSQL + Redis Seat Hold)
  activeHoldId: string | null;
  activeHoldToken: string | null;
  activeApiBookingId: string | null;
  activeApiPnr: string | null;

  initBookingForSchedule: (schedule: BusSchedule, journeyDate: string) => void;
  toggleSeat: (seat: SeatDefinition) => { ok: boolean; reason?: string };
  clearSeats: () => void;
  setBoardingPoint: (pt: BoardingDroppingPoint) => void;
  setDroppingPoint: (pt: BoardingDroppingPoint) => void;
  setPassengers: (passengers: PassengerDetail[], acceptedTerms: boolean) => void;
  setPaymentMethod: (method: PaymentMethod) => void;
  setActiveHold: (holdId: string, holdToken: string, expiresAtIso: string) => void;
  setActiveApiBooking: (bookingId: string, pnr: string) => void;
  setLastConfirmedBooking: (record: BookingRecord) => void;
  resetReservationTimer: () => void;
  completeSimulatedBooking: (method: PaymentMethod) => BookingRecord | null;
  resetDraft: () => void;
}

export const useBookingStore = create<BookingState>()(
  persist(
    (set, get) => ({
      schedule: null,
      journeyDate: getTodayISO(),
      selectedSeats: [],
      boardingPoint: null,
      droppingPoint: null,
      passengers: [],
      acceptedTerms: false,
      paymentMethod: "upi",
      reservationExpiresAt: null,
      lastConfirmedBooking: null,
      activeHoldId: null,
      activeHoldToken: null,
      activeApiBookingId: null,
      activeApiPnr: null,

      initBookingForSchedule: (schedule, journeyDate) => {
        const current = get();
        const isSame =
          current.schedule?.id === schedule.id &&
          current.journeyDate === journeyDate;
        if (isSame) {
          // Refresh schedule metadata/seats if switching from summary to live seats
          set({ schedule });
          return;
        }

        set({
          schedule,
          journeyDate: journeyDate || getTodayISO(),
          selectedSeats: [],
          boardingPoint: schedule.boardingPoints[0] ?? null,
          droppingPoint: schedule.droppingPoints[0] ?? null,
          passengers: [],
          acceptedTerms: false,
          reservationExpiresAt: null,
          activeHoldId: null,
          activeHoldToken: null,
          activeApiBookingId: null,
          activeApiPnr: null,
        });
      },

      toggleSeat: (seat) => {
        if (seat.status === "booked") {
          return { ok: false, reason: "This seat is already booked." };
        }
        if (seat.status === "reserved") {
          return {
            ok: false,
            reason: "This seat is temporarily locked by another passenger.",
          };
        }

        const { selectedSeats, reservationExpiresAt } = get();
        const exists = selectedSeats.some((s) => s.id === seat.id);
        if (exists) {
          const next = selectedSeats.filter((s) => s.id !== seat.id);
          set({
            selectedSeats: next,
            reservationExpiresAt: next.length > 0 ? reservationExpiresAt : null,
            activeHoldId: null,
            activeHoldToken: null,
            activeApiBookingId: null,
          });
          return { ok: true };
        }

        if (selectedSeats.length >= MAX_SEATS_PER_BOOKING) {
          return {
            ok: false,
            reason: `Maximum ${MAX_SEATS_PER_BOOKING} seats can be selected per booking.`,
          };
        }

        const next = [...selectedSeats, seat];
        set({
          selectedSeats: next,
          reservationExpiresAt:
            reservationExpiresAt ??
            Date.now() + RESERVATION_TIMEOUT_SECONDS * 1000,
          activeHoldId: null,
          activeHoldToken: null,
          activeApiBookingId: null,
        });
        return { ok: true };
      },

      clearSeats: () =>
        set({
          selectedSeats: [],
          reservationExpiresAt: null,
          activeHoldId: null,
          activeHoldToken: null,
          activeApiBookingId: null,
        }),

      setBoardingPoint: (boardingPoint) => set({ boardingPoint }),
      setDroppingPoint: (droppingPoint) => set({ droppingPoint }),

      setPassengers: (passengers, acceptedTerms) =>
        set({ passengers, acceptedTerms }),

      setPaymentMethod: (paymentMethod) => set({ paymentMethod }),

      setActiveHold: (activeHoldId, activeHoldToken, expiresAtIso) =>
        set({
          activeHoldId,
          activeHoldToken,
          reservationExpiresAt: new Date(expiresAtIso).getTime(),
        }),

      setActiveApiBooking: (activeApiBookingId, activeApiPnr) =>
        set({ activeApiBookingId, activeApiPnr }),

      setLastConfirmedBooking: (record) => {
        bookingService.saveBooking(record);
        set({ lastConfirmedBooking: record });
      },

      resetReservationTimer: () =>
        set({
          reservationExpiresAt:
            Date.now() + RESERVATION_TIMEOUT_SECONDS * 1000,
        }),

      completeSimulatedBooking: (method) => {
        const {
          schedule,
          journeyDate,
          selectedSeats,
          boardingPoint,
          droppingPoint,
          passengers,
        } = get();

        if (!schedule || selectedSeats.length === 0) return null;

        const baseFare = selectedSeats.reduce((acc, s) => acc + s.fare, 0);
        const taxes = Math.round(baseFare * DEMO_TAX_RATE);
        const totalFare = baseFare + taxes;

        const record: BookingRecord = {
          pnr: generateDemoPNR(),
          createdAt: new Date().toISOString(),
          scheduleId: schedule.id,
          busName: schedule.busName,
          busCategory: schedule.category,
          originId: schedule.originId,
          originName: schedule.originName,
          destinationId: schedule.destinationId,
          destinationName: schedule.destinationName,
          journeyDate,
          departureTime: schedule.departureTime,
          arrivalTime: schedule.arrivalTime,
          duration: schedule.duration,
          seatNumbers: selectedSeats.map((s) => s.number),
          passengers,
          boardingPoint: boardingPoint ?? schedule.boardingPoints[0],
          droppingPoint: droppingPoint ?? schedule.droppingPoints[0],
          baseFare,
          taxes,
          totalFare,
          paymentMethod: method,
          paymentStatus: "Simulated Paid",
          bookingStatus: "Upcoming",
          refundStatus: "None",
          isDemo: true,
        };

        bookingService.saveBooking(record);

        set({
          lastConfirmedBooking: record,
          paymentMethod: method,
        });

        return record;
      },

      resetDraft: () =>
        set({
          selectedSeats: [],
          passengers: [],
          acceptedTerms: false,
          reservationExpiresAt: null,
          activeHoldId: null,
          activeHoldToken: null,
          activeApiBookingId: null,
          activeApiPnr: null,
        }),
    }),
    {
      name: STORAGE_KEYS.BOOKING_DRAFT,
    }
  )
);
