import { z } from "zod";
import { INDIAN_STATES_AND_UTS } from "@/lib/config/commerce";

/**
 * Normalizes an Indian mobile number input (strips spaces, dashes, leading +91 or 0)
 * and validates that it matches a 10-digit Indian mobile number starting with 6-9.
 */
export function normalizeIndianMobile(input: string): string {
  const digits = input.replace(/[\s\-()]/g, "").replace(/^\+?91/, "").replace(/^0/, "");
  return digits;
}

export const indianPhoneSchema = z
  .string()
  .trim()
  .transform(normalizeIndianMobile)
  .refine((val) => /^[6-9]\d{9}$/.test(val), {
    error: "Enter a valid 10-digit Indian mobile number (starting with 6–9).",
  });

export const indianPinCodeSchema = z
  .string()
  .trim()
  .refine((val) => /^[1-9]\d{5}$/.test(val), {
    error: "Enter a valid 6-digit Indian PIN code.",
  });

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: "Enter a valid email address." }));

export const addressSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, { error: "Recipient full name is required." })
    .max(120, { error: "Full name is too long." }),
  line1: z
    .string()
    .trim()
    .min(5, { error: "Enter flat/house number, building, or street." })
    .max(200, { error: "Address line 1 is too long." }),
  line2: z
    .string()
    .trim()
    .max(200, { error: "Address line 2 is too long." })
    .optional()
    .default(""),
  locality: z
    .string()
    .trim()
    .min(2, { error: "Locality or neighbourhood is required." })
    .max(120, { error: "Locality is too long." }),
  city: z
    .string()
    .trim()
    .min(2, { error: "City or town is required." })
    .max(100, { error: "City name is too long." }),
  state: z.enum(INDIAN_STATES_AND_UTS, {
    error: "Select a valid Indian state or Union Territory.",
  }),
  pinCode: indianPinCodeSchema,
  landmark: z
    .string()
    .trim()
    .max(140, { error: "Landmark is too long." })
    .optional()
    .default(""),
});

export const cartItemInputSchema = z.object({
  productId: z.string().trim().min(1),
  sku: z.string().trim().min(1),
  quantity: z.number().int().min(1).max(25),
});

export const createOrderSchema = z
  .object({
    idempotencyKey: z
      .string()
      .trim()
      .min(8, { error: "Missing checkout idempotency key." })
      .max(120),
    customer: z.object({
      fullName: z
        .string()
        .trim()
        .min(2, { error: "Full name is required." })
        .max(120),
      email: emailSchema,
      phone: indianPhoneSchema,
    }),
    shippingAddress: addressSchema,
    billingSameAsShipping: z.boolean().default(true),
    billingAddress: addressSchema.optional(),
    giftMessage: z
      .string()
      .trim()
      .max(280, { error: "Gift note must be 280 characters or fewer." })
      .optional()
      .default(""),
    giftWrap: z.boolean().default(false),
    paymentMethod: z.enum(["online", "cashfree", "razorpay", "cod"]),
    acceptedPolicies: z.literal(true, {
      error: "Please accept the Terms & Conditions and Return Policy to proceed.",
    }),
    items: z
      .array(cartItemInputSchema)
      .min(1, { error: "Your cart is empty." })
      .max(30),
  })
  .superRefine((data, ctx) => {
    if (!data.billingSameAsShipping && !data.billingAddress) {
      ctx.addIssue({
        code: "custom",
        path: ["billingAddress"],
        message: "Billing address is required when different from shipping.",
      });
    }
  });

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type AddressInput = z.infer<typeof addressSchema>;
