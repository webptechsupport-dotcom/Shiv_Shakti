import { z } from "zod";

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters").max(80),
  email: z.string().trim().email("Valid email address is required"),
  mobile: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72),
});

export const loginSchema = z.object({
  emailOrMobile: z.string().trim().min(3, "Email or mobile is required"),
  password: z.string().min(1, "Password is required"),
});

export const createSeatHoldSchema = z.object({
  tripId: z.string().min(1),
  tripSeatIds: z.array(z.string().min(1)).min(1).max(6),
  discountCode: z.string().trim().optional(),
});

export const passengerInputSchema = z.object({
  tripSeatId: z.string().min(1),
  fullName: z.string().trim().min(2).max(80),
  age: z.number().int().min(1).max(120),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]),
  mobile: z.string().trim().regex(/^[6-9]\d{9}$/),
  email: z.string().trim().email(),
});

export const createBookingSchema = z.object({
  holdId: z.string().min(1),
  holdToken: z.string().min(1),
  boardingStopId: z.string().min(1),
  droppingStopId: z.string().min(1),
  emergencyContact: z.string().trim().optional(),
  passengers: z.array(passengerInputSchema).min(1).max(6),
  acceptedTerms: z.literal(true),
});

export const seatTemplateItemSchema = z.object({
  seatNumber: z.string().trim().min(1).max(10),
  deck: z.enum(["LOWER", "UPPER"]),
  rowIndex: z.number().int().min(0).max(20),
  colIndex: z.number().int().min(0).max(6),
  seatType: z.enum(["SEATER", "SEMI_SLEEPER", "SLEEPER"]),
  isWindow: z.boolean(),
  isLadiesOnly: z.boolean().default(false),
  priceMultiplierBps: z.number().int().min(5000).max(30000).default(10000),
});

export const createSeatLayoutSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    layoutType: z.string().trim().min(2).max(40),
    rowsLower: z.number().int().min(1).max(20),
    colsLower: z.number().int().min(1).max(6),
    rowsUpper: z.number().int().min(0).max(20).default(0),
    colsUpper: z.number().int().min(0).max(6).default(0),
    aisleAfterCol: z.number().int().min(0).max(5).default(1),
    seats: z.array(seatTemplateItemSchema).min(1),
  })
  .refine(
    (data) => {
      const nums = data.seats.map((s) => s.seatNumber.toUpperCase());
      return new Set(nums).size === nums.length;
    },
    { message: "Duplicate seat numbers are not allowed in a seat layout." }
  );

export const supportRequestSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  mobile: z.string().trim().regex(/^[6-9]\d{9}$/),
  subject: z.string().trim().min(3).max(150),
  message: z.string().trim().min(10).max(2000),
  bookingPnr: z.string().trim().optional(),
});
