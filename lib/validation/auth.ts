import { z } from "zod";
import {
  addressSchema,
  emailSchema,
  indianPhoneSchema,
} from "@/lib/validation/checkout";

export const sendOtpSchema = z.object({
  email: emailSchema,
  fullName: z
    .string()
    .trim()
    .max(120, { error: "Full name is too long." })
    .optional()
    .default(""),
});

export const signupWithOtpSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, { error: "Full name must be at least 2 characters." })
    .max(120, { error: "Full name is too long." }),
  email: emailSchema,
  otp: z
    .string()
    .trim()
    .refine((val) => /^\d{6}$/.test(val), {
      error: "Enter the 6-digit verification OTP sent to your email.",
    }),
  password: z
    .string()
    .min(8, { error: "Password must be at least 8 characters long." })
    .max(128, { error: "Password is too long." }),
  phone: z
    .union([z.literal(""), indianPhoneSchema])
    .optional()
    .default(""),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .min(1, { error: "Enter your password." })
    .max(128),
});

export const updateProfileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, { error: "Full name must be at least 2 characters." })
    .max(120, { error: "Full name is too long." }),
  phone: z
    .union([z.literal(""), indianPhoneSchema])
    .optional()
    .default(""),
  defaultAddress: addressSchema.nullable().optional().default(null),
});

export const cancelOrderSchema = z.object({
  orderRef: z.string().trim().min(6, { error: "Invalid order reference." }),
  trackingToken: z.string().trim().optional(),
  reason: z
    .string()
    .trim()
    .max(240, { error: "Cancellation note must be 240 characters or fewer." })
    .optional()
    .default(""),
});
