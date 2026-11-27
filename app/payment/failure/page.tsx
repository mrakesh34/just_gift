"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { XCircle } from "lucide-react";

function PaymentFailureInner() {
  const params = useSearchParams();
  const orderRef = params.get("order_ref") ?? "";
  const token = params.get("token") ?? "";
  const status = params.get("status") ?? "failed";
  const reason =
    params.get("reason") ??
    "The payment was not completed or could not be verified by the issuing bank.";

  return (
    <div className="mx-auto max-w-2xl border border-[#8B2E2E]/30 bg-[#FFFFFF] p-8 sm:p-10">
      <XCircle className="h-9 w-9 text-[#8B2E2E]" />
      <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8B2E2E]">
        Payment {status === "cancelled" ? "Cancelled" : "Unsuccessful"}
      </p>
      <h1 className="mt-1 font-editorial text-3xl sm:text-4xl font-medium text-[#1C1B19]">
        We Could Not Complete Your Payment
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[#59554E]">{reason}</p>

      {orderRef && (
        <p className="mt-4 border border-[#E2DBD0] bg-[#FAF8F4] px-4 py-3 font-mono text-xs text-[#59554E]">
          Order Reference: {orderRef} · Your cart items remain saved if you wish to retry.
        </p>
      )}

      <div className="mt-7 flex flex-wrap gap-3">
        <Link
          href="/checkout"
          className="bg-[#243B31] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF8F4]"
        >
          Return to Checkout
        </Link>
        {orderRef && token && (
          <Link
            href={`/order/${encodeURIComponent(orderRef)}?token=${encodeURIComponent(token)}`}
            className="border border-[#1C1B19] px-5 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#1C1B19]"
          >
            View Order Status
          </Link>
        )}
      </div>
    </div>
  );
}

export default function PaymentFailurePage() {
  return (
    <div className="bg-[#FAF8F4] px-4 py-14 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="mx-auto max-w-2xl h-56 border border-[#E2DBD0] bg-[#F3EFE7] animate-pulse" />
        }
      >
        <PaymentFailureInner />
      </Suspense>
    </div>
  );
}
