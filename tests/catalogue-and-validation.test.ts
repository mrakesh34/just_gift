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
  it("covers all 10 required product categories with both single products and gift kits", () => {
    const categoriesPresent = new Set(SAMPLE_CATALOGUE.map((p) => p.category));
    for (const category of PRODUCT_CATEGORIES) {
      expect(categoriesPresent.has(category)).toBe(true);
    }
    expect(SAMPLE_CATALOGUE.some((p) => p.productType === "gift_kit")).toBe(true);
    expect(SAMPLE_CATALOGUE.some((p) => p.productType === "single_product")).toBe(true);
    expect(SAMPLE_CATALOGUE.length).toBeGreaterThanOrEqual(20);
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
      const filePath = path.resolve(process.cwd(), "public", col.image.replace(/^\//, ""));
      expect(fs.existsSync(filePath), `Missing collection image ${col.image}`).toBe(true);
    }
    for (const product of SAMPLE_CATALOGUE) {
      for (const img of product.images) {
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
    expect(watches.length).toBe(3);
    expect(watches.every((w) => w.category === "Watches")).toBe(true);

    const kitsForCorporate = searchAndFilterCatalogue(
      products,
      { type: "gift_kit", recipient: "corporate" },
      mockStock
    );
    expect(kitsForCorporate.length).toBeGreaterThan(0);
    expect(kitsForCorporate.every((k) => k.productType === "gift_kit")).toBe(true);

    const under3000 = searchAndFilterCatalogue(
      products,
      { maxPriceRupees: 3000 },
      mockStock
    );
    expect(under3000.every((p) => p.pricePaise <= 300000)).toBe(true);

    const brassMatches = searchAndFilterCatalogue(products, { q: "brass" }, mockStock);
    expect(brassMatches.length).toBeGreaterThan(0);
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
    paymentGateway: "razorpay" as const,
    acceptedPolicies: true as const,
    items: [{ productId: "prod_kit_founders_desk", sku: "TGE-KIT-01-OLV", quantity: 1 }],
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

  it("computes integer paise totals without floating-point drift", () => {
    const belowThreshold = calculateOrderTotals({
      subtotalPaise: 189000, // ₹1,890
      giftWrapRequested: true,
      allItemsAreGiftKits: false,
    });
    expect(belowThreshold.shippingPaise).toBe(14900);
    expect(belowThreshold.giftWrapPaise).toBe(19900);
    expect(belowThreshold.grandTotalPaise).toBe(189000 + 14900 + 19900);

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
