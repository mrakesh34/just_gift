/**
 * Integer-paise currency formatting utilities for INR (₹).
 */

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const inrPreciseFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Formats integer paise into Indian Rupee display string (e.g. 649000 -> "₹6,490").
 * Uses decimal places only when fractional rupees exist.
 */
export function formatInrFromPaise(paise: number): string {
  const safePaise = Number.isFinite(paise) ? Math.round(paise) : 0;
  const rupees = safePaise / 100;
  if (safePaise % 100 === 0) {
    return inrFormatter.format(rupees);
  }
  return inrPreciseFormatter.format(rupees);
}

/**
 * Converts integer paise to major unit string with 2 decimal places (e.g. for Cashfree API order_amount).
 */
export function paiseToRupeesNumber(paise: number): number {
  const safePaise = Math.round(paise);
  return Number((safePaise / 100).toFixed(2));
}

export function calculateDiscountPercentage(
  pricePaise: number,
  compareAtPricePaise?: number | null
): number | null {
  if (!compareAtPricePaise || compareAtPricePaise <= pricePaise) return null;
  const pct = Math.round(
    ((compareAtPricePaise - pricePaise) / compareAtPricePaise) * 100
  );
  return pct > 0 ? pct : null;
}
