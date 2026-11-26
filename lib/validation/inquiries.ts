import { z } from "zod";
import { emailSchema, indianPhoneSchema } from "./checkout";

export const contactInquirySchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, { error: "Please enter your name." })
    .max(120),
  email: emailSchema,
  phone: indianPhoneSchema.optional().or(z.literal("")),
  companyName: z.string().trim().max(140).optional().default(""),
  inquiryType: z.enum([
    "corporate_gifting",
    "order_support",
    "bespoke_curation",
    "general",
  ]),
  estimatedQuantity: z.string().trim().max(60).optional().default(""),
  message: z
    .string()
    .trim()
    .min(10, { error: "Please share a brief note (at least 10 characters)." })
    .max(2000),
});

export const newsletterSchema = z.object({
  email: emailSchema,
});

export const trackingLookupSchema = z.object({
  orderRef: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^TGE-\d{8}-[A-Z0-9]{4,12}$/, {
      error: "Enter a valid order reference (e.g., TGE-20261126-A1B2C3).",
    }),
  token: z.string().trim().min(10).max(128).optional(),
  email: emailSchema.optional(),
}).refine((val) => Boolean(val.token || val.email), {
  error: "Provide either the secure tracking link token or the email used at checkout.",
});
