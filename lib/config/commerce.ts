/**
 * Centralized Indian e-commerce pricing, shipping, and tax configuration.
 * All monetary amounts are strictly stored and computed in integer paise (100 paise = ₹1).
 * Never use floating-point currency math anywhere in checkout or payment calculation.
 */

function parsePositiveIntEnv(value: string | undefined, fallback: number): number {
  if (!value || value.trim() === "") return fallback;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed < 0) return fallback;
  return parsed;
}

export function getCommerceConfig() {
  const freeShippingThresholdPaise = parsePositiveIntEnv(
    process.env.COMMERCE_FREE_SHIPPING_THRESHOLD_PAISE,
    250000 // ₹2,500
  );
  const standardShippingPaise = parsePositiveIntEnv(
    process.env.COMMERCE_STANDARD_SHIPPING_PAISE,
    14900 // ₹149
  );
  const giftWrapPaise = parsePositiveIntEnv(
    process.env.COMMERCE_GIFT_WRAP_PAISE,
    19900 // ₹199 for signature cotton-ribbon box + wax-sealed note on single items
  );
  // Tax rate in basis points (100 bps = 1%). Default 0 until verified HSN GST rate is configured by business CA.
  const taxRateBps = parsePositiveIntEnv(process.env.COMMERCE_TAX_RATE_BPS, 0);
  const taxInclusive = process.env.COMMERCE_TAX_INCLUSIVE !== "false";

  return {
    currency: "INR" as const,
    freeShippingThresholdPaise,
    standardShippingPaise,
    giftWrapPaise,
    taxRateBps,
    taxInclusive,
    reservationTtlMinutes: 20,
  };
}

export interface OrderPricingInput {
  subtotalPaise: number;
  giftWrapRequested: boolean;
  allItemsAreGiftKits: boolean;
}

export interface OrderPricingBreakdown {
  subtotalPaise: number;
  shippingPaise: number;
  giftWrapPaise: number;
  taxPaise: number;
  taxInclusive: boolean;
  taxRateBps: number;
  grandTotalPaise: number;
}

/**
 * Computes authoritative order totals in integer paise on the server.
 * Curated gift kits already include signature presentation packaging at no extra charge.
 */
export function calculateOrderTotals(input: OrderPricingInput): OrderPricingBreakdown {
  const cfg = getCommerceConfig();
  const subtotalPaise = Math.max(0, Math.round(input.subtotalPaise));

  const shippingPaise =
    subtotalPaise === 0 || subtotalPaise >= cfg.freeShippingThresholdPaise
      ? 0
      : cfg.standardShippingPaise;

  const giftWrapPaise =
    input.giftWrapRequested && !input.allItemsAreGiftKits && subtotalPaise > 0
      ? cfg.giftWrapPaise
      : 0;

  const taxableBasePaise = subtotalPaise + shippingPaise + giftWrapPaise;

  let taxPaise = 0;
  let grandTotalPaise = taxableBasePaise;

  if (cfg.taxRateBps > 0) {
    if (cfg.taxInclusive) {
      // Back-calculate inclusive GST share strictly for transparent invoice breakdown
      taxPaise = Math.round(
        (taxableBasePaise * cfg.taxRateBps) / (10000 + cfg.taxRateBps)
      );
      grandTotalPaise = taxableBasePaise;
    } else {
      taxPaise = Math.round((taxableBasePaise * cfg.taxRateBps) / 10000);
      grandTotalPaise = taxableBasePaise + taxPaise;
    }
  }

  return {
    subtotalPaise,
    shippingPaise,
    giftWrapPaise,
    taxPaise,
    taxInclusive: cfg.taxInclusive,
    taxRateBps: cfg.taxRateBps,
    grandTotalPaise,
  };
}

export const INDIAN_STATES_AND_UTS = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
] as const;
