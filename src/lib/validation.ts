import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const availabilitySchema = z.object({
  dayOfWeek: z.coerce.number().int().min(0).max(6),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Invalid time format"),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, "Invalid time format"),
  isActive: z.boolean().optional(),
});

export const bookingSchema = z.object({
  workspaceId: z.string().uuid("Invalid workspace"),
  clientName: z.string().min(1, "Name is required"),
  clientEmail: z.string().email("Invalid email"),
  startsAt: z.string().datetime("Invalid date"),
  endsAt: z.string().datetime("Invalid date"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type AvailabilityInput = z.infer<typeof availabilitySchema>;
export type BookingInput = z.infer<typeof bookingSchema>;

export const pricingSchema = z.object({
  plan: z.enum(["free", "pro", "team"]),
});

export type PricingInput = z.infer<typeof pricingSchema>;
