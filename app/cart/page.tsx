"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/components/cart/CartContext";
import { findProductAndVariantBySku } from "@/lib/catalogue";
import { formatInrFromPaise } from "@/lib/utilities/currency";

const FREE_SHIPPING_THRESHOLD_PAISE = 250000;
const STANDARD_SHIPPING_PAISE = 14900;

export default function CartPage() {
  const {
    items,
    isHydrated,
    subtotalPaise,
    updateQuantity,
    updateVariant,
    removeItem,
  } = useCart();

  const estimatedShipping =
    subtotalPaise === 0 || subtotalPaise >= FREE_SHIPPING_THRESHOLD_PAISE
      ? 0
      : STANDARD_SHIPPING_PAISE;

  const estimatedTotal = subtotalPaise + estimatedShipping;

  return (
    <div className="bg-[#FAF8F4]">
      <section className="border-b border-[#E2DBD0] bg-[#F3EFE7]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A7B4F]">
            Order Summary
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-medium text-[#1C1B19]">
            Your Shopping Bag
          </h1>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        {!isHydrated ? (
          <div className="h-52 border border-[#E2DBD0] bg-[#F3EFE7] animate-pulse" />
        ) : items.length === 0 ? (
          <div className="border border-[#E2DBD0] bg-[#FFFFFF] p-12 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center border border-[#E2DBD0] bg-[#F3EFE7] text-[#59554E]">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <h2 className="font-editorial text-3xl text-[#1C1B19]">
              Your shopping bag is currently empty
            </h2>
            <p className="mt-2 text-sm text-[#59554E]">
              Discover curated executive gift sets or select individual objects crafted for daily longevity.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/collections/executive-gifting"
                className="bg-[#243B31] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF8F4]"
              >
                Explore Gift Kits
              </Link>
              <Link
                href="/shop"
                className="border border-[#1C1B19] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#1C1B19]"
              >
                Browse All Products
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <ul className="divide-y divide-[#E2DBD0] border-t border-b border-[#E2DBD0]">
                {items.map((item) => {
                  const match = findProductAndVariantBySku(item.sku);
                  const variants = match?.product.variants ?? [];
                  return (
                    <li
                      key={item.sku}
                      className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex gap-4">
                        <Link
                          href={`/products/${item.productSlug}`}
                          className="relative h-28 w-24 shrink-0 overflow-hidden border border-[#E2DBD0] bg-[#F3EFE7]"
                        >
                          {item.image && (
                            <Image
                              src={item.image}
                              alt={item.productName}
                              fill
                              sizes="96px"
                              className="object-cover"
                            />
                          )}
                        </Link>
                        <div>
                          <Link
                            href={`/products/${item.productSlug}`}
                            className="font-editorial text-2xl font-medium text-[#1C1B19] hover:text-[#243B31]"
                          >
                            {item.productName}
                          </Link>
                          <p className="mt-1 font-mono text-xs text-[#59554E]">
                            SKU: {item.sku}
                          </p>
                          {variants.length > 1 ? (
                            <select
                              aria-label={`Finish for ${item.productName}`}
                              value={item.sku}
                              onChange={(e) => updateVariant(item.sku, e.target.value)}
                              className="mt-2 border border-[#C9BFB0] bg-[#FFFFFF] px-2.5 py-1.5 text-xs text-[#1C1B19]"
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
                          <p className="mt-2 text-xs font-medium tabular-nums text-[#59554E]">
                            Unit price: {formatInrFromPaise(item.unitPricePaise)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-6 sm:justify-end">
                        <div className="inline-flex items-center border border-[#C9BFB0] bg-[#FFFFFF]">
                          <button
                            type="button"
                            aria-label={`Decrease quantity for ${item.productName}`}
                            onClick={() => updateQuantity(item.sku, item.quantity - 1)}
                            className="px-3 py-2 text-[#59554E] hover:text-[#1C1B19]"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-8 text-center text-sm font-medium tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity for ${item.productName}`}
                            onClick={() => updateQuantity(item.sku, item.quantity + 1)}
                            className="px-3 py-2 text-[#59554E] hover:text-[#1C1B19]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <p className="min-w-[88px] text-right text-base font-semibold tabular-nums text-[#1C1B19]">
                          {formatInrFromPaise(item.unitPricePaise * item.quantity)}
                        </p>

                        <button
                          type="button"
                          onClick={() => removeItem(item.sku)}
                          aria-label={`Remove ${item.productName}`}
                          className="p-2 text-[#787268] hover:text-[#8B2E2E]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-6">
                <Link
                  href="/shop"
                  className="text-xs font-medium uppercase tracking-[0.14em] text-[#243B31] hover:underline"
                >
                  ← Continue Shopping
                </Link>
              </div>
            </div>

            <aside className="lg:col-span-4">
              <div className="border border-[#E2DBD0] bg-[#F3EFE7] p-6 sm:p-8">
                <h2 className="font-editorial text-2xl font-medium text-[#1C1B19]">
                  Estimated Summary
                </h2>
                <dl className="mt-5 space-y-3 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-[#59554E]">Subtotal</dt>
                    <dd className="font-medium tabular-nums text-[#1C1B19]">
                      {formatInrFromPaise(subtotalPaise)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#59554E]">Estimated Shipping</dt>
                    <dd className="font-medium tabular-nums text-[#1C1B19]">
                      {estimatedShipping === 0
                        ? "Complimentary"
                        : formatInrFromPaise(estimatedShipping)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#59554E]">Taxes</dt>
                    <dd className="text-xs text-[#59554E]">Verified at checkout</dd>
                  </div>
                  <div className="flex justify-between border-t border-[#C9BFB0] pt-3 text-base font-semibold">
                    <dt>Estimated Total</dt>
                    <dd className="tabular-nums">{formatInrFromPaise(estimatedTotal)}</dd>
                  </div>
                </dl>

                <Link
                  href="/checkout"
                  className="mt-6 flex w-full items-center justify-center gap-2 bg-[#243B31] px-6 py-4 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF8F4] hover:bg-[#1A2C24] transition-colors"
                >
                  Proceed to Guest Checkout
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <p className="mt-3 text-[11px] leading-relaxed text-[#59554E]">
                  Final prices, stock availability, and totals are independently verified by the server before Online Payment or Cash on Delivery (COD) checkout.
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
