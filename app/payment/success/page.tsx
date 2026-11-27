"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, Clock, RefreshCw, Truck, XCircle } from "lucide-react";
import { useCart } from "@/components/cart/CartContext";
import { CancelOrderButton } from "@/components/orders/CancelOrderButton";
import type { SanitizedPublicOrder } from "@/lib/orders";
import { formatInrFromPaise } from "@/lib/utilities/currency";
import { getExpectedDeliveryRange } from "@/lib/utilities/delivery";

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
  const [cancelNotice, setCancelNotice] = useState<string | null>(null);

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
          setError(json.error ?? "Unable to confirm order status.");
        } else {
          setError(null);
          setOrder(json.order);
          if (
            json.order.paymentStatus === "paid" ||
            (json.order.paymentMethod === "cod" &&
              json.order.orderStatus === "confirmed")
          ) {
            clearCart();
          }
        }
      } catch {
        if (active) {
          setError("Unable to connect right now. Please refresh to check your order status.");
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
      <div className="mx-auto max-w-3xl border-2 border-[#C9BFB0] bg-[#FFFFFF] p-10 sm:p-12 text-center text-[#1C1B19] shadow-sm">
        <RefreshCw className="mx-auto h-9 w-9 animate-spin text-[#243B31]" />
        <h1 className="mt-5 font-editorial text-3xl sm:text-4xl font-semibold text-[#1C1B19]">
          Confirming Your Order...
        </h1>
        <p className="mt-3 text-base text-[#4A4640]">
          Checking authoritative order and payment records on our server.
        </p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-3xl border-2 border-[#8B2E2E]/50 bg-[#FFFFFF] p-10 sm:p-12 text-center text-[#1C1B19] shadow-sm">
        <AlertCircle className="mx-auto h-10 w-10 text-[#8B2E2E]" />
        <h1 className="mt-5 font-editorial text-3xl sm:text-4xl font-semibold text-[#1C1B19]">
          Verification Unavailable
        </h1>
        <p className="mt-3 text-base text-[#4A4640]">
          {error ?? "Order details could not be verified."}
        </p>
        <Link
          href="/order"
          className="mt-7 inline-block bg-[#243B31] px-7 py-4 text-sm font-semibold uppercase tracking-[0.14em] text-[#FAF8F4]"
        >
          Look Up Order Status
        </Link>
      </div>
    );
  }

  const isCancelled = order.orderStatus === "cancelled";
  const isFailed =
    !isCancelled &&
    (order.orderStatus === "failed" || order.paymentStatus === "failed");
  const isCodConfirmed =
    !isCancelled &&
    !isFailed &&
    order.paymentMethod === "cod" &&
    order.orderStatus !== "refunded";
  const isPaid = order.paymentStatus === "paid";
  const isConfirmed = !isCancelled && !isFailed && (isPaid || isCodConfirmed);
  const isPending =
    !isCancelled &&
    !isFailed &&
    !isCodConfirmed &&
    (order.paymentStatus === "pending" || order.paymentStatus === "unpaid");

  const expectedDelivery = getExpectedDeliveryRange(order.createdAt);

  const bannerClass = isCancelled || isFailed
    ? "bg-[#8B2E2E] text-[#FAF8F4]"
    : isConfirmed
      ? "bg-[#243B31] text-[#FAF8F4]"
      : isPending
        ? "bg-[#7A5E35] text-[#FAF8F4]"
        : "bg-[#8B2E2E] text-[#FAF8F4]";

  return (
    <div className="mx-auto max-w-3xl overflow-hidden border-2 border-[#C9BFB0] bg-[#FFFFFF] text-[#1C1B19] shadow-sm">
      {/* High-contrast Status Header Banner */}
      <div className={`px-7 py-8 sm:px-10 sm:py-9 ${bannerClass}`}>
        <div className="flex items-start gap-4">
          {isCancelled || isFailed ? (
            <XCircle className="h-9 w-9 shrink-0 text-[#FAF8F4] mt-1" />
          ) : isConfirmed ? (
            <CheckCircle2 className="h-9 w-9 shrink-0 text-[#FAF8F4] mt-1" />
          ) : isPending ? (
            <Clock className="h-9 w-9 shrink-0 text-[#FAF8F4] mt-1" />
          ) : (
            <AlertCircle className="h-9 w-9 shrink-0 text-[#FAF8F4] mt-1" />
          )}

          <div>
            <p className="font-mono text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-[#FAF8F4]/90">
              Order Reference: {order.orderRef}
            </p>
            <h1 className="mt-1.5 font-editorial text-3xl sm:text-5xl font-semibold leading-tight text-[#FAF8F4]">
              {isCancelled
                ? "Order Cancelled"
                : isFailed
                  ? "Order Failed — Payment Unsuccessful"
                  : isCodConfirmed
                    ? "Thank You — Order Confirmed (COD)"
                    : isPaid
                      ? "Thank You — Payment Confirmed"
                      : isPending
                        ? "Payment Pending Verification"
                        : "Order Not Confirmed"}
            </h1>
            <p className="mt-3 text-base sm:text-lg leading-relaxed text-[#FAF8F4]/95">
              {isCancelled
                ? isPaid
                  ? "Your order is cancelled. Our team will process your refund manually within 5–7 business days."
                  : "Your order has been cancelled."
                : isFailed
                  ? "Your payment did not succeed, so this order failed and was not confirmed. No amount was captured."
                  : isCodConfirmed
                    ? "Your Cash on Delivery order is confirmed and queued for dispatch. Please keep the payable amount ready upon delivery."
                    : isPaid
                      ? "Your payment has been verified on our server and your order is confirmed for dispatch."
                      : isPending
                        ? "Your transaction is awaiting final confirmation from the payment gateway or webhook. Do not create a duplicate order yet."
                        : "Your payment did not complete and this order was not confirmed."}
            </p>
          </div>
        </div>
      </div>

      {/* Main Confirmation Body */}
      <div className="p-7 sm:p-10 space-y-7 text-[#1C1B19]">
        {cancelNotice && (
          <div className="border-2 border-[#8B2E2E]/40 bg-[#FDF6F6] p-4 text-base font-medium text-[#8B2E2E]">
            {cancelNotice}
          </div>
        )}

        {/* Expected Delivery Banner */}
        {!isCancelled && !isFailed && (
          <div className="flex items-start gap-3.5 border border-[#C9BFB0] bg-[#F3EFE7] p-5">
            <Truck className="h-6 w-6 shrink-0 text-[#243B31] mt-0.5" />
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[#243B31]">
                Expected Delivery Window
              </p>
              <p className="mt-1 text-base sm:text-lg font-semibold text-[#1C1B19]">
                {expectedDelivery.label}
              </p>
              <p className="mt-0.5 text-sm text-[#4A4640]">
                Delivering to {order.shippingDestination.city},{" "}
                {order.shippingDestination.state} – {order.shippingDestination.pinCode}
              </p>
            </div>
          </div>
        )}

        {/* Items & Totals */}
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-[#4A4640] pb-3 border-b border-[#C9BFB0]">
            Items in Your Order
          </h2>
          <ul className="divide-y divide-[#E2DBD0]">
            {order.items.map((item) => (
              <li
                key={item.sku}
                className="flex justify-between gap-4 py-4 text-base sm:text-lg text-[#1C1B19]"
              >
                <div>
                  <p className="font-semibold text-[#1C1B19]">{item.productName}</p>
                  <p className="mt-0.5 text-sm text-[#4A4640]">
                    {item.variantLabel} · Qty {item.quantity}
                  </p>
                </div>
                <p className="font-semibold tabular-nums text-[#1C1B19] whitespace-nowrap">
                  {formatInrFromPaise(item.lineTotalPaise)}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <dl className="space-y-3 border-t-2 border-[#C9BFB0] pt-5 text-base sm:text-lg text-[#1C1B19]">
          <div className="flex justify-between">
            <dt className="text-[#4A4640]">Subtotal</dt>
            <dd className="font-medium tabular-nums text-[#1C1B19]">
              {formatInrFromPaise(order.subtotalPaise)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[#4A4640]">Shipping</dt>
            <dd className="font-medium tabular-nums text-[#1C1B19]">
              {order.shippingPaise === 0
                ? "Complimentary"
                : formatInrFromPaise(order.shippingPaise)}
            </dd>
          </div>
          {order.giftWrapPaise > 0 && (
            <div className="flex justify-between">
              <dt className="text-[#4A4640]">Signature Gift Box</dt>
              <dd className="font-medium tabular-nums text-[#1C1B19]">
                {formatInrFromPaise(order.giftWrapPaise)}
              </dd>
            </div>
          )}
          <div className="flex justify-between border-t-2 border-[#C9BFB0] pt-4 text-xl sm:text-2xl font-bold text-[#1C1B19]">
            <dt>
              {isCodConfirmed
                ? "Payable on Delivery (COD)"
                : isPaid
                  ? "Amount Paid"
                  : "Order Total"}
            </dt>
            <dd className="tabular-nums text-[#1C1B19]">
              {formatInrFromPaise(order.grandTotalPaise)}
            </dd>
          </div>
        </dl>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Link
            href={`/order/${encodeURIComponent(order.orderRef)}?token=${encodeURIComponent(token)}`}
            className="bg-[#243B31] px-7 py-4 text-sm font-semibold uppercase tracking-[0.14em] text-[#FAF8F4] hover:bg-[#1A2C24]"
          >
            Track Order
          </Link>
          {isPending && (
            <button
              type="button"
              onClick={handleManualRefresh}
              className="border-2 border-[#1C1B19] px-6 py-4 text-sm font-semibold uppercase tracking-[0.14em] text-[#1C1B19]"
            >
              Refresh Status
            </button>
          )}
          <Link
            href="/profile"
            className="border-2 border-[#C9BFB0] px-6 py-4 text-sm font-semibold uppercase tracking-[0.14em] text-[#1C1B19] hover:border-[#1C1B19]"
          >
            View Order History
          </Link>
          <Link
            href="/shop"
            className="border border-[#C9BFB0] px-6 py-4 text-sm font-medium uppercase tracking-[0.14em] text-[#4A4640] hover:text-[#1C1B19]"
          >
            Continue Browsing
          </Link>
        </div>

        {order.canCancel && (
          <div className="border-t border-[#E2DBD0] pt-6">
            <CancelOrderButton
              orderRef={order.orderRef}
              trackingToken={token}
              isPaidOnline={order.paymentStatus === "paid"}
              onCancelled={(updated, requiresManualRefund) => {
                setOrder(updated);
                setCancelNotice(
                  requiresManualRefund
                    ? "Order cancelled. Our team will process your manual refund within 5–7 business days."
                    : "Order cancelled successfully."
                );
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <div className="min-h-[70vh] bg-[#FAF8F4] px-4 py-12 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="mx-auto max-w-3xl h-72 border-2 border-[#C9BFB0] bg-[#F3EFE7] animate-pulse" />
        }
      >
        <PaymentSuccessContent />
      </Suspense>
    </div>
  );
}
