import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  COLLECTIONS,
  PRODUCT_CATEGORIES,
  SAMPLE_CATALOGUE,
  getPublishedProducts,
  searchAndFilterCatalogue,
} from "@/lib/catalogue";
import { calculateOrderTotals } from "@/lib/config/commerce";
import { createOrderSchema } from "@/lib/validation/checkout";

describe("Catalogue integrity & Supabase seed alignment", () => {
  it("contains only verified live products with valid categories and SKUs", () => {
    expect(SAMPLE_CATALOGUE.length).toBeGreaterThanOrEqual(3);
    const validCategories = new Set<string>(PRODUCT_CATEGORIES);
    const seenIds = new Set<string>();
    const seenSkus = new Set<string>();

    for (const product of SAMPLE_CATALOGUE) {
      expect(validCategories.has(product.category)).toBe(true);
      expect(product.isSampleCatalogueItem).not.toBe(true);
      expect(product.pricePaise).toBeGreaterThan(0);
      expect(product.variants.length).toBeGreaterThan(0);
      expect(seenIds.has(product.id)).toBe(false);
      seenIds.add(product.id);
      for (const variant of product.variants) {
        expect(seenSkus.has(variant.sku)).toBe(false);
        seenSkus.add(variant.sku);
      }
    }
  });

  it("aligns every product and SKU in supabase/seed.sql with SAMPLE_CATALOGUE", () => {
    const seedSql = fs.readFileSync(
      path.resolve(process.cwd(), "supabase/seed.sql"),
      "utf8"
    );
    for (const product of SAMPLE_CATALOGUE) {
      expect(seedSql).toContain(product.id);
      for (const variant of product.variants) {
        expect(seedSql).toContain(variant.sku);
      }
    }
  });

  it("verifies every referenced local image file exists on disk", () => {
    for (const col of COLLECTIONS) {
      if (col.image.startsWith("http://") || col.image.startsWith("https://")) continue;
      const filePath = path.resolve(process.cwd(), "public", col.image.replace(/^\//, ""));
      expect(fs.existsSync(filePath), `Missing collection image ${col.image}`).toBe(true);
    }
    for (const product of SAMPLE_CATALOGUE) {
      for (const img of product.images) {
        if (img.src.startsWith("http://") || img.src.startsWith("https://")) continue;
        const filePath = path.resolve(process.cwd(), "public", img.src.replace(/^\//, ""));
        expect(fs.existsSync(filePath), `Missing product image ${img.src}`).toBe(true);
      }
    }
  });
});

describe("Search & Filter functionality", () => {
  const products = getPublishedProducts();
  const mockStock: Record<string, { available: number; unitsSold: number }> = {};
  for (const p of products) {
    for (const v of p.variants) {
      mockStock[v.sku] = { available: v.seedStock, unitsSold: 0 };
    }
  }

  it("filters accurately by search keyword, category, type, recipient, and INR price range", () => {
    const watches = searchAndFilterCatalogue(
      products,
      { category: "Watches" },
      mockStock
    );
    expect(watches.length).toBeGreaterThanOrEqual(3);
    expect(watches.every((w) => w.category === "Watches")).toBe(true);

    const forHim = searchAndFilterCatalogue(
      products,
      { type: "single_product", recipient: "him" },
      mockStock
    );
    expect(forHim.length).toBeGreaterThan(0);
    expect(forHim.every((p) => p.recipient.includes("him"))).toBe(true);

    const under5000 = searchAndFilterCatalogue(
      products,
      { maxPriceRupees: 5000 },
      mockStock
    );
    expect(under5000.length).toBeGreaterThan(0);
    expect(under5000.every((p) => p.pricePaise <= 500000)).toBe(true);

    const titanMatches = searchAndFilterCatalogue(products, { q: "Titan" }, mockStock);
    expect(titanMatches.length).toBeGreaterThanOrEqual(3);
  });

  it("sorts cleanly by price ascending and descending", () => {
    const asc = searchAndFilterCatalogue(products, { sort: "price_asc" }, mockStock);
    const desc = searchAndFilterCatalogue(products, { sort: "price_desc" }, mockStock);
    expect(asc[0].pricePaise).toBeLessThanOrEqual(asc[asc.length - 1].pricePaise);
    expect(desc[0].pricePaise).toBeGreaterThanOrEqual(desc[desc.length - 1].pricePaise);
  });
});

describe("Indian checkout validation & integer paise pricing", () => {
  const basePayload = {
    idempotencyKey: "idem_12345678",
    customer: {
      fullName: "Rohan Sharma",
      email: "rohan@example.in",
      phone: "+91 98765 43210",
    },
    shippingAddress: {
      fullName: "Rohan Sharma",
      line1: "42 Residency Road",
      line2: "",
      locality: "Ashok Nagar",
      city: "Bengaluru",
      state: "Karnataka" as const,
      pinCode: "560025",
      landmark: "",
    },
    billingSameAsShipping: true,
    giftMessage: "Congratulations on the new role.",
    giftWrap: false,
    paymentMethod: "online" as const,
    acceptedPolicies: true as const,
    items: [{ productId: "prod_watch_titan_nt1802nl02", sku: "TITAN-NT1802NL02", quantity: 1 }],
  };

  it("accepts and normalizes valid Indian mobile numbers and 6-digit PIN codes", () => {
    const parsed = createOrderSchema.safeParse(basePayload);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.customer.phone).toBe("9876543210");
    }
  });

  it("rejects invalid Indian PIN codes and non-Indian mobile prefixes", () => {
    const badPin = createOrderSchema.safeParse({
      ...basePayload,
      shippingAddress: { ...basePayload.shippingAddress, pinCode: "012345" },
    });
    expect(badPin.success).toBe(false);

    const badPhone = createOrderSchema.safeParse({
      ...basePayload,
      customer: { ...basePayload.customer, phone: "1234567890" },
    });
    expect(badPhone.success).toBe(false);
  });

  it("computes integer paise totals with complimentary shipping and no floating-point drift", () => {
    const belowThreshold = calculateOrderTotals({
      subtotalPaise: 189000, // ₹1,890
      giftWrapRequested: true,
      allItemsAreGiftKits: false,
    });
    expect(belowThreshold.shippingPaise).toBe(0);
    expect(belowThreshold.giftWrapPaise).toBe(19900);
    expect(belowThreshold.grandTotalPaise).toBe(189000 + 19900);

    const aboveThresholdKit = calculateOrderTotals({
      subtotalPaise: 649000, // ₹6,490
      giftWrapRequested: true,
      allItemsAreGiftKits: true,
    });
    expect(aboveThresholdKit.shippingPaise).toBe(0);
    expect(aboveThresholdKit.giftWrapPaise).toBe(0);
    expect(aboveThresholdKit.grandTotalPaise).toBe(649000);
  });
});
