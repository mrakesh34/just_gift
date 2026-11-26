"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, Clock, RefreshCw } from "lucide-react";
import { useCart } from "@/components/cart/CartContext";
import type { SanitizedPublicOrder } from "@/lib/orders";
import { formatInrFromPaise } from "@/lib/utilities/currency";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const { clearCart } = useCart();

  const orderRef = searchParams.get("order_ref") ?? "";
  const token = searchParams.get("token") ?? "";
  const provider = searchParams.get("provider") ?? "";
  const providerOrderId = searchParams.get("provider_order_id") ?? "";

  const [order, setOrder] = useState<SanitizedPublicOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    let active = true;
    async function runVerification() {
      if (!orderRef || !token) {
        if (active) {
          setError("Missing order reference or verification token.");
          setLoading(false);
        }
        return;
      }

      try {
        if (provider === "cashfree" && providerOrderId && !providerOrderId.includes("_sim_")) {
          await fetch("/api/payments/cashfree/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ orderRef, trackingToken: token, providerOrderId }),
          });
        }

        const res = await fetch(
          `/api/payments/status?order_ref=${encodeURIComponent(orderRef)}&token=${encodeURIComponent(token)}&sync=1`
        );
        const json = (await res.json()) as {
          ok?: boolean;
          order?: SanitizedPublicOrder;
          error?: string;
        };

        if (!active) return;
        if (!res.ok || !json.ok || !json.order) {
          setError(json.error ?? "Unable to confirm order payment state.");
        } else {
          setError(null);
          setOrder(json.order);
          if (json.order.paymentStatus === "paid") {
            clearCart();
          }
        }
      } catch {
        if (active) {
          setError("Network error while verifying payment status with the server.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void runVerification();
    return () => {
      active = false;
    };
  }, [orderRef, token, provider, providerOrderId, refreshTick, clearCart]);

  const handleManualRefresh = () => {
    setLoading(true);
    setError(null);
    setRefreshTick((t) => t + 1);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl border border-[#E2DBD0] bg-[#FFFFFF] p-10 text-center">
        <RefreshCw className="mx-auto h-7 w-7 animate-spin text-[#243B31]" />
        <h1 className="mt-4 font-editorial text-3xl text-[#1C1B19]">
          Verifying Payment with Gateway...
        </h1>
        <p className="mt-2 text-sm text-[#59554E]">
          We never confirm an order based solely on a redirect URL. Checking server records now.
        </p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-2xl border border-[#8B2E2E]/40 bg-[#FFFFFF] p-10 text-center">
        <AlertCircle className="mx-auto h-8 w-8 text-[#8B2E2E]" />
        <h1 className="mt-4 font-editorial text-3xl text-[#1C1B19]">
          Verification Unavailable
        </h1>
        <p className="mt-2 text-sm text-[#59554E]">
          {error ?? "Order details could not be verified."}
        </p>
        <Link
          href="/order"
          className="mt-6 inline-block bg-[#243B31] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF8F4]"
        >
          Look Up Order Status
        </Link>
      </div>
    );
  }

  const isPaid = order.paymentStatus === "paid";
  const isPending =
    order.paymentStatus === "pending" || order.paymentStatus === "unpaid";

  return (
    <div className="mx-auto max-w-3xl border border-[#E2DBD0] bg-[#FFFFFF] p-8 sm:p-10">
      <div className="flex items-start gap-4 border-b border-[#E2DBD0] pb-6">
        {isPaid ? (
          <CheckCircle2 className="h-8 w-8 shrink-0 text-[#243B31]" />
        ) : isPending ? (
          <Clock className="h-8 w-8 shrink-0 text-[#9A7B4F]" />
        ) : (
          <AlertCircle className="h-8 w-8 shrink-0 text-[#8B2E2E]" />
        )}

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9A7B4F]">
            Order Reference: {order.orderRef}
          </p>
          <h1 className="mt-1 font-editorial text-3xl sm:text-4xl font-medium text-[#1C1B19]">
            {isPaid
              ? "Thank You — Payment Confirmed"
              : isPending
                ? "Payment Pending Verification"
                : "Payment Not Confirmed"}
          </h1>
          <p className="mt-2 text-sm text-[#59554E]">
            {isPaid
              ? "Your payment has been verified on our server and your items are allocated for dispatch."
              : isPending
                ? "Your transaction is awaiting final confirmation from the payment gateway or webhook. Do not create a duplicate order yet."
                : "Your payment did not complete. Any reserved inventory has been released."}
          </p>
        </div>
      </div>

      {/* Items & Totals */}
      <div className="mt-6 space-y-6">
        <ul className="divide-y divide-[#E2DBD0]">
          {order.items.map((item) => (
            <li key={item.sku} className="flex justify-between gap-4 py-3 text-sm">
              <div>
                <p className="font-medium text-[#1C1B19]">{item.productName}</p>
                <p className="text-xs text-[#59554E]">
                  {item.variantLabel} · SKU {item.sku} · Qty {item.quantity}
                </p>
              </div>
              <p className="font-medium tabular-nums">
                {formatInrFromPaise(item.lineTotalPaise)}
              </p>
            </li>
          ))}
        </ul>

        <dl className="space-y-2 border-t border-[#E2DBD0] pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-[#59554E]">Subtotal</dt>
            <dd className="tabular-nums">{formatInrFromPaise(order.subtotalPaise)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[#59554E]">Shipping</dt>
            <dd className="tabular-nums">
              {order.shippingPaise === 0
                ? "Complimentary"
                : formatInrFromPaise(order.shippingPaise)}
            </dd>
          </div>
          {order.giftWrapPaise > 0 && (
            <div className="flex justify-between">
              <dt className="text-[#59554E]">Signature Gift Box</dt>
              <dd className="tabular-nums">{formatInrFromPaise(order.giftWrapPaise)}</dd>
            </div>
          )}
          <div className="flex justify-between font-semibold text-base pt-2 border-t border-[#E2DBD0]">
            <dt>{isPaid ? "Amount Paid" : "Order Total"}</dt>
            <dd className="tabular-nums">{formatInrFromPaise(order.grandTotalPaise)}</dd>
          </div>
        </dl>

        <div className="flex flex-wrap gap-3 pt-4">
          <Link
            href={`/order/${encodeURIComponent(order.orderRef)}?token=${encodeURIComponent(token)}`}
            className="bg-[#243B31] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF8F4]"
          >
            Open Order Tracking Link
          </Link>
          {isPending && (
            <button
              type="button"
              onClick={handleManualRefresh}
              className="border border-[#1C1B19] px-5 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#1C1B19]"
            >
              Refresh Verification Status
            </button>
          )}
          <Link
            href="/shop"
            className="border border-[#C9BFB0] px-5 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#59554E]"
          >
            Continue Browsing
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <div className="bg-[#FAF8F4] px-4 py-14 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="mx-auto max-w-2xl h-64 border border-[#E2DBD0] bg-[#F3EFE7] animate-pulse" />
        }
      >
        <PaymentSuccessContent />
      </Suspense>
    </div>
  );
}
