"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { CheckCircle2, Clock, Package, Truck, XCircle } from "lucide-react";
import { CancelOrderButton } from "@/components/orders/CancelOrderButton";
import type { SanitizedPublicOrder } from "@/lib/orders";
import { formatInrFromPaise } from "@/lib/utilities/currency";
import { getExpectedDeliveryRange } from "@/lib/utilities/delivery";

function OrderDetailInner() {
  const params = useParams<{ orderRef: string }>();
  const searchParams = useSearchParams();
  const orderRef = decodeURIComponent(params.orderRef ?? "");
  const token = searchParams.get("token") ?? "";

  const [order, setOrder] = useState<SanitizedPublicOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelNotice, setCancelNotice] = useState<string | null>(null);

  useEffect(() => {
    async function loadOrder() {
      if (!orderRef || !token) {
        setError("A secure tracking token is required to inspect this order.");
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(
          `/api/tracking?order_ref=${encodeURIComponent(orderRef)}&token=${encodeURIComponent(token)}`
        );
        const json = (await res.json()) as {
          ok?: boolean;
          order?: SanitizedPublicOrder;
          error?: string;
        };
        if (!res.ok || !json.ok || !json.order) {
          setError(json.error ?? "Unable to load order details.");
        } else {
          setOrder(json.order);
        }
      } catch {
        setError("Network error retrieving order tracking.");
      } finally {
        setLoading(false);
      }
    }
    void loadOrder();
  }, [orderRef, token]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl h-80 border-2 border-[#C9BFB0] bg-[#F3EFE7] animate-pulse" />
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-2xl border-2 border-[#C9BFB0] bg-[#FFFFFF] p-10 text-center text-[#1C1B19]">
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1C1B19]">
          Order Access Restricted
        </h1>
        <p className="mt-3 text-base text-[#4A4640]">{error}</p>
        <Link
          href="/order"
          className="mt-6 inline-block bg-[#243B31] px-7 py-3.5 text-sm font-semibold uppercase tracking-[0.14em] text-[#FAF8F4]"
        >
          Look Up with Order Ref &amp; Email
        </Link>
      </div>
    );
  }

  const isCancelled = order.orderStatus === "cancelled";
  const isFailed =
    !isCancelled &&
    (order.orderStatus === "failed" || order.paymentStatus === "failed");
  const expectedDelivery = getExpectedDeliveryRange(order.createdAt);

  return (
    <div className="mx-auto max-w-4xl space-y-8 text-[#1C1B19]">
      <div className="border-2 border-[#C9BFB0] bg-[#FFFFFF] p-6 sm:p-10 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#E2DBD0] pb-6">
          <div>
            <p className="font-mono text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#9A7B4F]">
              {order.orderRef}
            </p>
            <h1 className="mt-1.5 font-editorial text-3xl sm:text-5xl font-semibold text-[#1C1B19] capitalize">
              Order Status: {order.orderStatus.replace(/_/g, " ")}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[#4A4640]">
              Payment Status:{" "}
              <span className="font-semibold uppercase text-[#1C1B19]">
                {order.paymentStatus}
              </span>{" "}
              · Method:{" "}
              <span className="font-medium text-[#1C1B19]">
                {order.paymentMethod === "cod"
                  ? "Cash on Delivery (COD)"
                  : "Online Payment"}
              </span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-[#4A4640]">
              Total
            </p>
            <p className="text-2xl sm:text-3xl font-bold tabular-nums text-[#1C1B19]">
              {formatInrFromPaise(order.grandTotalPaise)}
            </p>
          </div>
        </div>

        {cancelNotice && (
          <div className="mt-6 border border-[#8B2E2E]/40 bg-[#FDF6F6] p-4 text-base font-medium text-[#8B2E2E]">
            {cancelNotice}
          </div>
        )}

        {(isCancelled || isFailed) && (
          <div className="mt-6 flex items-start gap-3 border border-[#8B2E2E]/40 bg-[#FDF6F6] p-4 text-sm sm:text-base text-[#8B2E2E]">
            <XCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">
                {isFailed
                  ? "This order failed because the payment was not completed."
                  : "This order has been cancelled."}
              </p>
              {isCancelled && order.paymentStatus === "paid" && (
                <p className="mt-1">
                  Your online payment is queued for manual refund by our team within 5–7 business days.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Milestone Progress */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3 text-sm sm:text-base">
          <div className="border border-[#C9BFB0] bg-[#FAF8F4] p-4">
            <div className="flex items-center gap-2 font-semibold text-[#1C1B19]">
              <CheckCircle2 className="h-4 w-4 text-[#243B31]" />
              <span>Payment</span>
            </div>
            <p className="mt-1.5 text-[#4A4640] capitalize">{order.paymentStatus}</p>
          </div>

          <div className="border border-[#C9BFB0] bg-[#FAF8F4] p-4">
            <div className="flex items-center gap-2 font-semibold text-[#1C1B19]">
              <Package className="h-4 w-4 text-[#243B31]" />
              <span>Fulfilment</span>
            </div>
            <p className="mt-1.5 text-[#4A4640] capitalize">
              {isCancelled
                ? "Cancelled"
                : isFailed
                  ? "Failed"
                  : order.shipment?.shippingStatus.replace(/_/g, " ") ?? "Awaiting fulfilment"}
            </p>
          </div>

          <div className="border border-[#C9BFB0] bg-[#FAF8F4] p-4">
            <div className="flex items-center gap-2 font-semibold text-[#1C1B19]">
              <Truck className="h-4 w-4 text-[#243B31]" />
              <span>{isCancelled || isFailed ? "Destination" : "Expected Delivery"}</span>
            </div>
            <p className="mt-1.5 font-medium text-[#1C1B19]">
              {isCancelled || isFailed
                ? `${order.shippingDestination.city}, ${order.shippingDestination.state}`
                : expectedDelivery.label}
            </p>
          </div>
        </div>

        {order.shipment?.trackingNumber && (
          <div className="mt-6 border border-[#243B31]/40 bg-[#F3EFE7] p-5 text-sm sm:text-base">
            <p className="font-semibold text-[#1C1B19]">Courier Tracking Details</p>
            <p className="mt-1 text-[#4A4640]">
              Carrier: {order.shipment.carrier ?? "Assigned Courier"} · Tracking #{" "}
              <span className="font-mono font-semibold text-[#1C1B19]">
                {order.shipment.trackingNumber}
              </span>
            </p>
            {order.shipment.trackingUrl && (
              <a
                href={order.shipment.trackingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block font-semibold text-[#243B31] underline"
              >
                Track with Courier →
              </a>
            )}
          </div>
        )}

        {!isCancelled &&
          !order.shipment?.trackingNumber &&
          (order.paymentStatus === "paid" ||
            (order.paymentMethod === "cod" && order.orderStatus === "confirmed")) && (
            <div className="mt-6 flex items-center gap-3 border border-[#C9BFB0] bg-[#FAF8F4] p-4 text-sm sm:text-base text-[#4A4640]">
              <Clock className="h-5 w-5 text-[#9A7B4F] shrink-0" />
              <span>
                Your order is confirmed and queued for packing. Courier tracking details will appear here once dispatched.
              </span>
            </div>
          )}

        {/* Line Items */}
        <h2 className="mt-8 text-sm font-semibold uppercase tracking-[0.14em] text-[#1C1B19]">
          Items Ordered
        </h2>
        <ul className="mt-3 divide-y divide-[#E2DBD0] border-t border-b border-[#C9BFB0]">
          {order.items.map((item) => (
            <li key={item.sku} className="flex justify-between gap-4 py-4 text-base sm:text-lg">
              <div>
                <Link
                  href={`/products/${item.productSlug}`}
                  className="font-semibold text-[#1C1B19] hover:text-[#243B31]"
                >
                  {item.productName}
                </Link>
                <p className="text-sm text-[#4A4640]">
                  {item.variantLabel} · Qty {item.quantity}
                </p>
              </div>
              <p className="font-semibold tabular-nums text-[#1C1B19]">
                {formatInrFromPaise(item.lineTotalPaise)}
              </p>
            </li>
          ))}
        </ul>

        {order.giftMessage && (
          <div className="mt-6 border border-[#E2DBD0] bg-[#F3EFE7] p-5 text-sm">
            <p className="font-semibold uppercase tracking-[0.14em] text-[#4A4640]">
              Enclosed Gift Message
            </p>
            <p className="mt-1 font-editorial text-xl italic text-[#1C1B19]">
              &ldquo;{order.giftMessage}&rdquo;
            </p>
          </div>
        )}

        {order.canCancel && (
          <div className="mt-8 border-t border-[#E2DBD0] pt-6">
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

export default function OrderTrackingDetailPage() {
  return (
    <div className="min-h-[70vh] bg-[#FAF8F4] px-4 py-12 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="mx-auto max-w-4xl h-80 border-2 border-[#C9BFB0] bg-[#F3EFE7] animate-pulse" />
        }
      >
        <OrderDetailInner />
      </Suspense>
    </div>
  );
}
