"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { CheckCircle2, Clock, Package, Truck } from "lucide-react";
import type { SanitizedPublicOrder } from "@/lib/orders";
import { formatInrFromPaise } from "@/lib/utilities/currency";

function OrderDetailInner() {
  const params = useParams<{ orderRef: string }>();
  const searchParams = useSearchParams();
  const orderRef = decodeURIComponent(params.orderRef ?? "");
  const token = searchParams.get("token") ?? "";

  const [order, setOrder] = useState<SanitizedPublicOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
    return <div className="mx-auto max-w-3xl h-72 border border-[#E2DBD0] bg-[#F3EFE7] animate-pulse" />;
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-2xl border border-[#E2DBD0] bg-[#FFFFFF] p-10 text-center">
        <h1 className="font-editorial text-3xl text-[#1C1B19]">Order Access Restricted</h1>
        <p className="mt-2 text-sm text-[#59554E]">{error}</p>
        <Link
          href="/order"
          className="mt-6 inline-block bg-[#243B31] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF8F4]"
        >
          Look Up with Order Ref &amp; Email
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="border border-[#E2DBD0] bg-[#FFFFFF] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2DBD0] pb-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-[#9A7B4F]">
              {order.orderRef}
            </p>
            <h1 className="mt-1 font-editorial text-3xl sm:text-4xl font-medium text-[#1C1B19]">
              Order Status: {order.orderStatus.replace(/_/g, " ")}
            </h1>
            <p className="mt-1 text-xs text-[#59554E]">
              Payment Status:{" "}
              <span className="font-semibold uppercase text-[#1C1B19]">
                {order.paymentStatus}
              </span>{" "}
              · Gateway: {order.preferredGateway.toUpperCase()}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs uppercase tracking-[0.14em] text-[#59554E]">Total</p>
            <p className="text-2xl font-semibold tabular-nums text-[#1C1B19]">
              {formatInrFromPaise(order.grandTotalPaise)}
            </p>
          </div>
        </div>

        {/* Milestone Progress */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3 text-xs">
          <div className="border border-[#E2DBD0] bg-[#FAF8F4] p-4">
            <div className="flex items-center gap-2 font-semibold text-[#1C1B19]">
              <CheckCircle2 className="h-4 w-4 text-[#243B31]" />
              <span>Payment Verification</span>
            </div>
            <p className="mt-1.5 text-[#59554E] capitalize">{order.paymentStatus}</p>
          </div>

          <div className="border border-[#E2DBD0] bg-[#FAF8F4] p-4">
            <div className="flex items-center gap-2 font-semibold text-[#1C1B19]">
              <Package className="h-4 w-4 text-[#243B31]" />
              <span>Fulfilment</span>
            </div>
            <p className="mt-1.5 text-[#59554E] capitalize">
              {order.shipment?.shippingStatus.replace(/_/g, " ") ?? "Awaiting fulfilment"}
            </p>
          </div>

          <div className="border border-[#E2DBD0] bg-[#FAF8F4] p-4">
            <div className="flex items-center gap-2 font-semibold text-[#1C1B19]">
              <Truck className="h-4 w-4 text-[#243B31]" />
              <span>Destination</span>
            </div>
            <p className="mt-1.5 text-[#59554E]">
              {order.shippingDestination.city}, {order.shippingDestination.state} –{" "}
              {order.shippingDestination.pinCode}
            </p>
          </div>
        </div>

        {order.shipment?.trackingNumber && (
          <div className="mt-6 border border-[#243B31]/30 bg-[#F3EFE7] p-4 text-xs">
            <p className="font-semibold text-[#1C1B19]">Courier Tracking Details</p>
            <p className="mt-1 text-[#59554E]">
              Carrier: {order.shipment.carrier ?? "Assigned Courier"} · Tracking #{" "}
              <span className="font-mono font-medium text-[#1C1B19]">
                {order.shipment.trackingNumber}
              </span>
            </p>
            {order.shipment.trackingUrl && (
              <a
                href={order.shipment.trackingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block font-medium text-[#243B31] underline"
              >
                Track with Courier →
              </a>
            )}
          </div>
        )}

        {!order.shipment?.trackingNumber && order.paymentStatus === "paid" && (
          <div className="mt-6 flex items-center gap-2.5 border border-[#E2DBD0] bg-[#FAF8F4] p-4 text-xs text-[#59554E]">
            <Clock className="h-4 w-4 text-[#9A7B4F] shrink-0" />
            <span>
              Your order is confirmed and queued for packing. Courier tracking details will appear here once dispatched.
            </span>
          </div>
        )}

        {/* Line Items */}
        <h2 className="mt-8 text-xs font-semibold uppercase tracking-[0.16em] text-[#1C1B19]">
          Items Ordered
        </h2>
        <ul className="mt-3 divide-y divide-[#E2DBD0] border-t border-b border-[#E2DBD0]">
          {order.items.map((item) => (
            <li key={item.sku} className="flex justify-between py-3.5 text-sm">
              <div>
                <Link
                  href={`/products/${item.productSlug}`}
                  className="font-medium text-[#1C1B19] hover:text-[#243B31]"
                >
                  {item.productName}
                </Link>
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

        {order.giftMessage && (
          <div className="mt-6 border border-[#E2DBD0] bg-[#F3EFE7] p-4 text-xs">
            <p className="font-semibold uppercase tracking-[0.14em] text-[#59554E]">
              Enclosed Gift Message
            </p>
            <p className="mt-1 font-editorial text-lg italic text-[#1C1B19]">
              &ldquo;{order.giftMessage}&rdquo;
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function OrderTrackingDetailPage() {
  return (
    <div className="bg-[#FAF8F4] px-4 py-12 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="mx-auto max-w-4xl h-72 border border-[#E2DBD0] bg-[#F3EFE7] animate-pulse" />
        }
      >
        <OrderDetailInner />
      </Suspense>
    </div>
  );
}
