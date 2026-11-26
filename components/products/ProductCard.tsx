"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Check, Plus } from "lucide-react";
import { useCart } from "@/components/cart/CartContext";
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
    <article className="group flex flex-col border border-[#E2DBD0] bg-[#FFFFFF] transition-colors hover:border-[#C9BFB0]">
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-[4/5] w-full overflow-hidden bg-[#F3EFE7]"
      >
        <Image
          src={product.images[0].src}
          alt={product.images[0].alt}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />

        {/* Subtle editorial labels */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.productType === "gift_kit" && (
            <span className="bg-[#243B31] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#FAF8F4]">
              Curated Gift Kit
            </span>
          )}
          {totalAvailable <= 0 && (
            <span className="bg-[#1C1B19]/85 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#FAF8F4]">
              Sold Out
            </span>
          )}
        </div>

        {discountPct && (
          <span className="absolute top-3 right-3 border border-[#9A7B4F]/40 bg-[#FAF8F4]/95 px-2 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-[#9A7B4F]">
            Save {discountPct}%
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#59554E]">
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

          <Link href={`/products/${product.slug}`} className="mt-1.5 block">
            <h3 className="font-editorial text-xl font-medium leading-snug text-[#1C1B19] group-hover:text-[#243B31] transition-colors">
              {product.name}
            </h3>
          </Link>

          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#59554E]">
            {product.shortDescription}
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-[#E2DBD0]/80 flex items-center justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-sm font-semibold tabular-nums text-[#1C1B19]">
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
              className={`mt-0.5 text-[11px] ${
                totalAvailable <= 0
                  ? "text-[#8B2E2E]"
                  : totalAvailable <= 4
                    ? "text-[#8A6024]"
                    : "text-[#59554E]"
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
            className="inline-flex items-center gap-1.5 border border-[#1C1B19] bg-transparent px-3 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[#1C1B19] hover:bg-[#243B31] hover:border-[#243B31] hover:text-[#FAF8F4] disabled:cursor-not-allowed disabled:opacity-40 transition-colors"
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
