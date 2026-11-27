"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Check, Plus } from "lucide-react";
import { useCart } from "@/components/cart/CartContext";
import { ExpandableText } from "@/components/shared/ExpandableText";
import type { Product } from "@/lib/catalogue";
import type { SkuInventorySnapshot } from "@/lib/database";
import { calculateDiscountPercentage, formatInrFromPaise } from "@/lib/utilities/currency";

interface ProductCardProps {
  product: Product;
  inventoryMap: Record<string, SkuInventorySnapshot>;
}

export function ProductCard({ product, inventoryMap }: ProductCardProps) {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const defaultVariant = product.variants[0];
  const totalAvailable = product.variants.reduce(
    (sum, v) => sum + (inventoryMap[v.sku]?.available ?? v.seedStock),
    0
  );
  const firstInStockVariant =
    product.variants.find(
      (v) => (inventoryMap[v.sku]?.available ?? v.seedStock) > 0
    ) ?? defaultVariant;

  const discountPct = calculateDiscountPercentage(
    product.pricePaise,
    product.compareAtPricePaise
  );

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!firstInStockVariant || totalAvailable <= 0) return;

    addItem({
      productId: product.id,
      sku: firstInStockVariant.sku,
      quantity: 1,
      openCart: true,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#E2DBD0] bg-[#FFFFFF] shadow-xs transition-all hover:border-[#C9BFB0] hover:shadow-md">
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-square w-full overflow-hidden border-b border-[#EFEAE0] bg-[#FFFFFF]"
      >
        <Image
          src={product.images[0].src}
          alt={product.images[0].alt}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-contain p-3 transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />

        {/* Subtle editorial labels */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.productType === "gift_kit" && (
            <span className="rounded-md bg-[#243B31] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#FAF8F4]">
              Gift Kit
            </span>
          )}
          {totalAvailable <= 0 && (
            <span className="rounded-md bg-[#1C1B19]/85 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#FAF8F4]">
              Sold Out
            </span>
          )}
        </div>

        {discountPct && (
          <span className="absolute top-3 right-3 rounded-md border border-[#9A7B4F]/40 bg-[#FAF8F4]/95 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#9A7B4F]">
            Save {discountPct}%
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9A7B4F]">
              {product.category}
            </p>
            {product.variants.length > 1 && (
              <div className="flex items-center gap-1" aria-label="Available finishes">
                {product.variants.slice(0, 4).map((variant) => (
                  <span
                    key={variant.sku}
                    title={variant.label}
                    className="h-2.5 w-2.5 rounded-full border border-[#C9BFB0]"
                    style={{ backgroundColor: variant.colorHex ?? "#59554E" }}
                  />
                ))}
              </div>
            )}
          </div>

          <h3 className="mt-1.5 font-editorial text-sm sm:text-[15px] font-semibold leading-snug text-[#1C1B19]">
            <ExpandableText
              text={product.name}
              maxWords={5}
              href={`/products/${product.slug}`}
              linkClassName="hover:text-[#243B31] transition-colors"
              buttonClassName="ml-1 inline-block text-[11px] font-semibold lowercase tracking-normal text-[#243B31] underline underline-offset-2 hover:text-[#1A2C24] cursor-pointer"
            />
          </h3>

          <p className="mt-1.5 text-xs leading-relaxed text-[#59554E]">
            <ExpandableText
              text={product.shortDescription}
              maxWords={12}
              buttonClassName="ml-1 inline-block text-[11px] font-semibold lowercase text-[#243B31] underline underline-offset-2 hover:text-[#1A2C24] cursor-pointer"
            />
          </p>
        </div>

        <div className="mt-3.5 pt-3 border-t border-[#EFEAE0] flex items-center justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-base font-bold tabular-nums text-[#1C1B19]">
                {formatInrFromPaise(product.pricePaise)}
              </span>
              {product.compareAtPricePaise &&
                product.compareAtPricePaise > product.pricePaise && (
                  <span className="text-xs tabular-nums text-[#787268] line-through">
                    {formatInrFromPaise(product.compareAtPricePaise)}
                  </span>
                )}
            </div>
            <p
              className={`mt-0.5 text-[11px] font-medium ${
                totalAvailable <= 0
                  ? "text-[#8B2E2E]"
                  : totalAvailable <= 4
                    ? "text-[#8A6024]"
                    : "text-[#243B31]"
              }`}
            >
              {totalAvailable <= 0
                ? "Out of stock"
                : totalAvailable <= 4
                  ? `Only ${totalAvailable} left`
                  : "In stock"}
            </p>
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={totalAvailable <= 0}
            aria-label={`Add ${product.name} to bag`}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#243B31] bg-transparent px-3 py-1.5 text-xs font-semibold text-[#243B31] hover:bg-[#243B31] hover:text-[#FAF8F4] disabled:cursor-not-allowed disabled:opacity-40 transition-colors"
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Added
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                Add
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
