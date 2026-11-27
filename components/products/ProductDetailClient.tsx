"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  ChevronDown,
  Gift,
  Minus,
  PackageCheck,
  Plus,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { useCart } from "@/components/cart/CartContext";
import { ExpandableText } from "@/components/shared/ExpandableText";
import type { Product } from "@/lib/catalogue";
import { brandConfig } from "@/lib/config/brand";
import type { SkuInventorySnapshot } from "@/lib/database";
import { calculateDiscountPercentage, formatInrFromPaise } from "@/lib/utilities/currency";

interface ProductDetailClientProps {
  product: Product;
  inventoryMap: Record<string, SkuInventorySnapshot>;
  expectedDeliveryLabel: string;
}

export function ProductDetailClient({
  product,
  inventoryMap,
  expectedDeliveryLabel,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { addItem } = useCart();

  const initialVariant =
    product.variants.find(
      (v) => (inventoryMap[v.sku]?.available ?? v.seedStock) > 0
    ) ?? product.variants[0];

  const [selectedSku, setSelectedSku] = useState(initialVariant.sku);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<string>("specs");

  const activeVariant =
    product.variants.find((v) => v.sku === selectedSku) ?? product.variants[0];
  const availableStock =
    inventoryMap[activeVariant.sku]?.available ?? activeVariant.seedStock;
  const maxOrderQty = Math.min(25, Math.max(0, availableStock));
  const discountPct = calculateDiscountPercentage(
    product.pricePaise,
    product.compareAtPricePaise
  );

  const handleVariantChange = (sku: string) => {
    setSelectedSku(sku);
    const nextStock = inventoryMap[sku]?.available ?? 1;
    setQuantity((prev) => Math.max(1, Math.min(prev, Math.max(1, nextStock))));
  };

  const handleAddToCart = () => {
    if (availableStock <= 0) return;
    addItem({
      productId: product.id,
      sku: activeVariant.sku,
      quantity,
      openCart: true,
    });
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  const handleBuyNow = () => {
    if (availableStock <= 0) return;
    addItem({
      productId: product.id,
      sku: activeVariant.sku,
      quantity,
      openCart: false,
    });
    router.push("/checkout");
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10">
      {/* Image Gallery: Side thumbnails + full uncropped photo fit cleanly above fold */}
      <div className="lg:col-span-6">
        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2 sm:flex sm:w-[72px] sm:shrink-0 sm:flex-col">
              {product.images.map((img, idx) => (
                <button
                  key={`${img.src}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  aria-label={`View image ${idx + 1} of ${product.name}`}
                  className={`relative aspect-square w-full overflow-hidden rounded-lg border bg-[#FFFFFF] transition-all cursor-pointer ${
                    idx === activeImageIndex
                      ? "border-[#243B31] ring-2 ring-[#243B31]/25"
                      : "border-[#E2DBD0] hover:border-[#9A7B4F]"
                  }`}
                >
                  <Image
                    src={img.src}
                    alt={img.alt}
                    fill
                    sizes="72px"
                    className="object-contain p-1"
                  />
                </button>
              ))}
            </div>
          )}

          <div className="relative h-[320px] sm:h-[430px] flex-1 overflow-hidden rounded-xl border border-[#E2DBD0] bg-[#FFFFFF]">
            <Image
              src={product.images[activeImageIndex]?.src ?? product.images[0].src}
              alt={product.images[activeImageIndex]?.alt ?? product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-contain p-3"
            />
            {product.productType === "gift_kit" && (
              <span className="absolute top-3 left-3 rounded-md bg-[#243B31] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#FAF8F4]">
                Curated Gift Kit
              </span>
            )}
          </div>
        </div>

        {/* Included Items Visual Breakdown for Gift Kits */}
        {product.productType === "gift_kit" && product.kitDetails && (
          <section
            aria-labelledby="kit-contents-heading"
            className="mt-10 border border-[#E2DBD0] bg-[#F3EFE7] p-6 sm:p-8"
          >
            <div className="flex items-center gap-2.5">
              <Gift className="h-4 w-4 text-[#243B31]" />
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#243B31]">
                Inside This Curated Kit
              </p>
            </div>
            <h2
              id="kit-contents-heading"
              className="mt-2 font-editorial text-2xl sm:text-3xl font-medium text-[#1C1B19]"
            >
              What the Presentation Box Contains
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#59554E]">
              {product.kitDetails.packaging}
            </p>

            <ul className="mt-6 divide-y divide-[#E2DBD0] border-t border-b border-[#E2DBD0]">
              {product.kitDetails.includedItems.map((kitItem) => (
                <li
                  key={kitItem.name}
                  className="flex items-center justify-between gap-4 py-4"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    {kitItem.image && (
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden border border-[#E2DBD0] bg-[#FAF8F4]">
                        <Image
                          src={kitItem.image}
                          alt={kitItem.name}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#1C1B19]">
                        {kitItem.name}
                      </p>
                      <p className="mt-0.5 text-xs text-[#59554E]">{kitItem.detail}</p>
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-[#59554E]">
                    × {kitItem.quantity}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs text-[#59554E]">
              <div>
                <p className="font-semibold uppercase tracking-[0.14em] text-[#1C1B19]">
                  Suitable Occasions
                </p>
                <p className="mt-1">{product.occasions.join(" · ")}</p>
              </div>
              <div>
                <p className="font-semibold uppercase tracking-[0.14em] text-[#1C1B19]">
                  Personalisation &amp; Gift Note
                </p>
                <p className="mt-1">{product.kitDetails.personalisationNote}</p>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Product Purchase Column */}
      <div className="lg:col-span-6">
        <div className="lg:sticky lg:top-20">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9A7B4F]">
            <span>{product.category}</span>
            <span>·</span>
            <span>{product.subcategory}</span>
          </div>

          <h1 className="mt-1.5 font-editorial text-xl sm:text-2xl font-semibold tracking-tight text-[#1C1B19]">
            <ExpandableText
              text={product.name}
              maxWords={5}
              buttonClassName="ml-2 inline-block text-xs font-semibold lowercase tracking-normal text-[#243B31] underline underline-offset-2 hover:text-[#1A2C24] cursor-pointer"
            />
          </h1>

          {/* Pricing */}
          <div className="mt-3 flex flex-wrap items-baseline gap-2.5">
            <span className="text-2xl font-bold tabular-nums text-[#1C1B19]">
              {formatInrFromPaise(product.pricePaise)}
            </span>
            {product.compareAtPricePaise &&
              product.compareAtPricePaise > product.pricePaise && (
                <>
                  <span className="text-sm tabular-nums text-[#787268] line-through">
                    {formatInrFromPaise(product.compareAtPricePaise)}
                  </span>
                  {discountPct && (
                    <span className="rounded-full border border-[#9A7B4F]/40 bg-[#F3EFE7] px-2.5 py-0.5 text-[11px] font-semibold text-[#9A7B4F]">
                      Save {discountPct}%
                    </span>
                  )}
                </>
              )}
          </div>
          <p className="mt-0.5 text-xs text-[#6B655D]">
            Inclusive of all taxes · Free Pan-India shipping
          </p>

          <p className="mt-3.5 text-sm leading-relaxed text-[#4A4640]">
            <ExpandableText
              text={product.fullDescription}
              maxWords={14}
              buttonClassName="ml-1.5 inline-block text-xs font-semibold lowercase text-[#243B31] underline underline-offset-2 hover:text-[#1A2C24] cursor-pointer"
            />
          </p>

          {/* Variant selector (only rendered when variants apply) */}
          {product.variants.length > 1 ? (
            <div className="mt-4 border-t border-[#E2DBD0] pt-3.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold uppercase tracking-[0.12em] text-[#1C1B19]">
                  Style / Finish
                </span>
                <span className="text-[#59554E]">{activeVariant.label}</span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const stock = inventoryMap[variant.sku]?.available ?? variant.seedStock;
                  const isSelected = variant.sku === activeVariant.sku;
                  return (
                    <button
                      key={variant.sku}
                      type="button"
                      onClick={() => handleVariantChange(variant.sku)}
                      className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                        isSelected
                          ? "border-[#243B31] bg-[#243B31] text-[#FAF8F4]"
                          : "border-[#C9BFB0] bg-[#FFFFFF] text-[#1C1B19] hover:border-[#1C1B19]"
                      } ${stock <= 0 ? "opacity-60" : ""}`}
                    >
                      {variant.colorHex && (
                        <span
                          className="h-3 w-3 rounded-full border border-white/40"
                          style={{ backgroundColor: variant.colorHex }}
                        />
                      )}
                      <span>{variant.label}</span>
                      {stock <= 0 && <span className="text-[10px]">(Sold out)</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2DBD0] pt-3 text-xs">
              <span className="text-[#59554E]">
                <strong className="font-semibold text-[#1C1B19]">Style:</strong>{" "}
                {activeVariant.label}
              </span>
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  availableStock <= 0
                    ? "bg-[#FDF6F6] text-[#8B2E2E]"
                    : availableStock <= 4
                      ? "bg-[#FFF8EB] text-[#8A6024]"
                      : "bg-[#243B31]/10 text-[#243B31]"
                }`}
              >
                {availableStock <= 0
                  ? "Out of Stock"
                  : availableStock <= 4
                    ? `Only ${availableStock} left`
                    : "In Stock"}
              </span>
            </div>
          )}

          {product.variants.length > 1 && (
            <div className="mt-2.5 text-xs">
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  availableStock <= 0
                    ? "bg-[#FDF6F6] text-[#8B2E2E]"
                    : availableStock <= 4
                      ? "bg-[#FFF8EB] text-[#8A6024]"
                      : "bg-[#243B31]/10 text-[#243B31]"
                }`}
              >
                {availableStock <= 0
                  ? "Out of Stock"
                  : availableStock <= 4
                    ? `Only ${availableStock} left`
                    : "In Stock"}
              </span>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="mt-4 space-y-2.5">
            <div className="flex items-stretch gap-2.5">
              <div className="inline-flex items-center rounded-lg border border-[#C9BFB0] bg-[#FFFFFF]">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={quantity <= 1 || availableStock <= 0}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3 py-2.5 text-[#59554E] hover:text-[#1C1B19] disabled:opacity-40"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-9 text-center text-sm font-semibold tabular-nums text-[#1C1B19]">
                  {availableStock <= 0 ? 0 : quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={quantity >= maxOrderQty || availableStock <= 0}
                  onClick={() => setQuantity((q) => Math.min(maxOrderQty, q + 1))}
                  className="px-3 py-2.5 text-[#59554E] hover:text-[#1C1B19] disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={availableStock <= 0}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg border border-[#243B31] bg-[#243B31] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F4] hover:bg-[#1A2C24] disabled:cursor-not-allowed disabled:opacity-45 transition-colors"
              >
                {addedFeedback ? (
                  <>
                    <Check className="h-4 w-4" />
                    Added to Bag
                  </>
                ) : (
                  "Add to Bag"
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={handleBuyNow}
              disabled={availableStock <= 0}
              className="w-full rounded-lg border border-[#1C1B19] bg-[#FFFFFF] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#1C1B19] hover:bg-[#F3EFE7] disabled:cursor-not-allowed disabled:opacity-45 transition-colors"
            >
              Buy Now — Express Checkout
            </button>
          </div>

          {/* Service Commitments */}
          <div className="mt-6 grid grid-cols-1 gap-3 border border-[#E2DBD0] bg-[#F3EFE7] p-4 text-xs text-[#59554E]">
            <div className="flex items-start gap-3">
              <Truck className="h-4 w-4 shrink-0 text-[#243B31] mt-0.5" />
              <div>
                <p className="font-semibold text-[#1C1B19]">
                  Expected Delivery: {expectedDeliveryLabel}
                </p>
                <p className="mt-0.5">
                  {brandConfig.shipping.estimatedDispatchText}. Complimentary Pan-India insured shipping on all orders.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <PackageCheck className="h-4 w-4 shrink-0 text-[#243B31] mt-0.5" />
              <div>
                <p className="font-medium text-[#1C1B19]">Gift Message &amp; Presentation</p>
                <p className="mt-0.5">
                  Complimentary gift card note at checkout. Optional rigid gift box sleeve for individual items.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#243B31] mt-0.5" />
              <div>
                <p className="font-medium text-[#1C1B19]">Flexible Indian Payments</p>
                <p className="mt-0.5">
                  Pay safely via UPI (GPay, PhonePe), Cards, NetBanking, or Cash on Delivery (COD).
                </p>
              </div>
            </div>
          </div>

          {/* Highlights */}
          <div className="mt-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1C1B19]">
              Key Highlights
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-[#59554E]">
              {product.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#9A7B4F]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Accordions */}
          <div className="mt-8 divide-y divide-[#E2DBD0] border-t border-b border-[#E2DBD0]">
            <div>
              <button
                type="button"
                onClick={() =>
                  setOpenAccordion(openAccordion === "specs" ? "" : "specs")
                }
                aria-expanded={openAccordion === "specs"}
                className="flex w-full items-center justify-between py-4 text-left text-xs font-semibold uppercase tracking-[0.15em] text-[#1C1B19]"
              >
                <span>Specifications</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    openAccordion === "specs" ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openAccordion === "specs" && (
                <div className="pb-5">
                  <dl className="space-y-2.5 text-xs">
                    {product.specifications.map((spec) => (
                      <div
                        key={spec.label}
                        className="flex justify-between gap-4 border-b border-[#E2DBD0]/50 pb-2"
                      >
                        <dt className="text-[#59554E]">{spec.label}</dt>
                        <dd className="text-right font-medium text-[#1C1B19]">
                          {spec.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </div>

            <div>
              <button
                type="button"
                onClick={() =>
                  setOpenAccordion(openAccordion === "shipping" ? "" : "shipping")
                }
                aria-expanded={openAccordion === "shipping"}
                className="flex w-full items-center justify-between py-4 text-left text-xs font-semibold uppercase tracking-[0.15em] text-[#1C1B19]"
              >
                <span>Delivery, Returns &amp; Corporate Orders</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    openAccordion === "shipping" ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openAccordion === "shipping" && (
                <div className="pb-5 space-y-2.5 text-xs leading-relaxed text-[#59554E]">
                  <p>
                    Orders confirmed before 2:00 PM IST ship within 1–2 business days via insured Indian courier partners.
                  </p>
                  <p>
                    Unused items in original packaging are eligible for return inspection within 7 days of delivery. See our{" "}
                    <Link href="/policies/returns" className="text-[#243B31] underline">
                      Return Policy
                    </Link>{" "}
                    and{" "}
                    <Link href="/policies/shipping" className="text-[#243B31] underline">
                      Shipping Policy
                    </Link>
                    .
                  </p>
                  <p>
                    Ordering 15+ units for an office welcome or festive campaign?{" "}
                    <Link
                      href="/contact?type=corporate_gifting"
                      className="text-[#243B31] underline"
                    >
                      Speak with Corporate Desk
                    </Link>
                    .
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
