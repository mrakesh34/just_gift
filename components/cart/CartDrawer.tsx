"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight } from "lucide-react";
import { useCart } from "./CartContext";
import { formatInrFromPaise } from "@/lib/utilities/currency";
import { findProductAndVariantBySku } from "@/lib/catalogue";

const FREE_SHIPPING_THRESHOLD_PAISE = 250000;

export function CartDrawer() {
  const {
    items,
    isDrawerOpen,
    closeDrawer,
    totalItems,
    subtotalPaise,
    updateQuantity,
    updateVariant,
    removeItem,
  } = useCart();

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD_PAISE - subtotalPaise
  );
  const progressPct = Math.min(
    100,
    Math.round((subtotalPaise / FREE_SHIPPING_THRESHOLD_PAISE) * 100)
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <div
        className="fixed inset-0 bg-[#1C1B19]/40 backdrop-blur-[1px] transition-opacity"
        onClick={closeDrawer}
        aria-hidden="true"
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FAF8F4] border-l border-[#E2DBD0] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E2DBD0] px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4 w-4 text-[#243B31]" strokeWidth={1.75} />
            <h2 className="font-editorial text-2xl font-medium tracking-tight text-[#1C1B19]">
              Your Bag ({totalItems})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close shopping bag"
            className="p-2 text-[#59554E] hover:text-[#1C1B19] transition-colors"
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Free shipping indicator */}
        <div className="border-b border-[#E2DBD0] bg-[#F3EFE7] px-6 py-3">
          <p className="text-xs text-[#1C1B19]">
            {remainingForFreeShipping === 0 && subtotalPaise > 0 ? (
              <span className="font-medium text-[#243B31]">
                Complimentary Pan-India insured shipping unlocked.
              </span>
            ) : (
              <>
                Add{" "}
                <span className="font-semibold tabular-nums">
                  {formatInrFromPaise(remainingForFreeShipping)}
                </span>{" "}
                more for complimentary insured shipping across India.
              </>
            )}
          </p>
          <div className="mt-2 h-1 w-full bg-[#E2DBD0] overflow-hidden">
            <div
              className="h-full bg-[#243B31] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="mb-4 flex h-12 w-12 items-center justify-center border border-[#E2DBD0] bg-[#F3EFE7] text-[#59554E]">
                <ShoppingBag className="h-5 w-5" strokeWidth={1.5} />
              </div>
              <p className="font-editorial text-2xl text-[#1C1B19]">Your bag is empty</p>
              <p className="mt-2 max-w-xs text-sm text-[#59554E]">
                Explore curated executive gift kits or individual watches, leather goods, and desk objects.
              </p>
              <div className="mt-6 flex flex-col gap-2.5 w-full max-w-[240px]">
                <Link
                  href="/collections/executive-gifting"
                  onClick={closeDrawer}
                  className="bg-[#243B31] px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF8F4] hover:bg-[#1A2C24] transition-colors"
                >
                  Explore Gift Kits
                </Link>
                <Link
                  href="/shop"
                  onClick={closeDrawer}
                  className="border border-[#1C1B19] px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#1C1B19] hover:bg-[#F3EFE7] transition-colors"
                >
                  Shop All Pieces
                </Link>
              </div>
            </div>
          ) : (
            <ul className="divide-y divide-[#E2DBD0]">
              {items.map((item) => {
                const match = findProductAndVariantBySku(item.sku);
                const variants = match?.product.variants ?? [];

                return (
                  <li key={item.sku} className="py-5 first:pt-0">
                    <div className="flex gap-4">
                      <Link
                        href={`/products/${item.productSlug}`}
                        onClick={closeDrawer}
                        className="relative h-24 w-20 shrink-0 overflow-hidden border border-[#E2DBD0] bg-[#F3EFE7]"
                      >
                        {item.image && (
                          <Image
                            src={item.image}
                            alt={item.productName}
                            fill
                            sizes="80px"
                            className="object-cover"
                          />
                        )}
                      </Link>

                      <div className="flex flex-1 flex-col justify-between min-w-0">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              href={`/products/${item.productSlug}`}
                              onClick={closeDrawer}
                              className="text-sm font-medium text-[#1C1B19] hover:text-[#243B31] leading-snug"
                            >
                              {item.productName}
                            </Link>
                            <button
                              type="button"
                              onClick={() => removeItem(item.sku)}
                              aria-label={`Remove ${item.productName}`}
                              className="text-[#787268] hover:text-[#8B2E2E] p-1 transition-colors"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          {variants.length > 1 ? (
                            <select
                              aria-label={`Select edition for ${item.productName}`}
                              value={item.sku}
                              onChange={(e) => updateVariant(item.sku, e.target.value)}
                              className="mt-1.5 w-full border border-[#E2DBD0] bg-[#FAF8F4] px-2 py-1 text-xs text-[#59554E]"
                            >
                              {variants.map((v) => (
                                <option key={v.sku} value={v.sku}>
                                  {v.label}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <p className="mt-1 text-xs text-[#59554E]">{item.variantLabel}</p>
                          )}
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center border border-[#E2DBD0] bg-[#FFFFFF]">
                            <button
                              type="button"
                              aria-label={`Decrease quantity of ${item.productName}`}
                              onClick={() => updateQuantity(item.sku, item.quantity - 1)}
                              className="px-2.5 py-1.5 text-[#59554E] hover:text-[#1C1B19]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="px-2.5 text-xs font-medium tabular-nums text-[#1C1B19]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase quantity of ${item.productName}`}
                              onClick={() => updateQuantity(item.sku, item.quantity + 1)}
                              className="px-2.5 py-1.5 text-[#59554E] hover:text-[#1C1B19]"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <p className="text-sm font-medium tabular-nums text-[#1C1B19]">
                            {formatInrFromPaise(item.unitPricePaise * item.quantity)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#E2DBD0] bg-[#F3EFE7] px-6 py-5">
            <div className="flex items-baseline justify-between">
              <span className="text-xs uppercase tracking-[0.14em] text-[#59554E]">
                Estimated Subtotal
              </span>
              <span className="text-lg font-semibold tabular-nums text-[#1C1B19]">
                {formatInrFromPaise(subtotalPaise)}
              </span>
            </div>
            <p className="mt-1.5 text-xs text-[#59554E]">
              Shipping & gift presentation calculated at checkout. All prices verified server-side.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-2.5">
              <Link
                href="/checkout"
                onClick={closeDrawer}
                className="flex items-center justify-center gap-2 bg-[#243B31] px-5 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF8F4] hover:bg-[#1A2C24] transition-colors"
              >
                Proceed to Checkout
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/cart"
                  onClick={closeDrawer}
                  className="border border-[#C9BFB0] bg-[#FAF8F4] px-4 py-2.5 text-center text-xs font-medium uppercase tracking-[0.12em] text-[#1C1B19] hover:border-[#1C1B19] transition-colors"
                >
                  View Full Bag
                </Link>
                <button
                  type="button"
                  onClick={closeDrawer}
                  className="border border-[#C9BFB0] bg-transparent px-4 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#59554E] hover:text-[#1C1B19] transition-colors"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
