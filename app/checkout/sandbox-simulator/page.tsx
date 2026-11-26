"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle, CheckCircle2, Clock, ShieldAlert, XCircle } from "lucide-react";
import { useCart } from "@/components/cart/CartContext";

function SandboxSimulatorInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { clearCart } = useCart();

  const provider = params.get("provider") ?? "razorpay";
  const orderRef = params.get("order_ref") ?? "";
  const providerOrderId = params.get("provider_order_id") ?? "";
  const token = params.get("token") ?? "";

  const [submitting, setSubmitting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function triggerOutcome(outcome: "paid" | "pending" | "failed" | "cancelled") {
    setSubmitting(outcome);
    setError(null);
    try {
      const res = await fetch("/api/payments/sandbox/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderRef,
          trackingToken: token,
          provider,
          providerOrderId,
          outcome,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        status?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setError(json.error ?? "Unable to execute sandbox simulation.");
        setSubmitting(null);
        return;
      }

      if (outcome === "paid") {
        clearCart();
        router.push(
          `/payment/success?order_ref=${encodeURIComponent(orderRef)}&token=${encodeURIComponent(token)}&provider=${encodeURIComponent(provider)}`
        );
      } else if (outcome === "pending") {
        router.push(
          `/payment/success?order_ref=${encodeURIComponent(orderRef)}&token=${encodeURIComponent(token)}&provider=${encodeURIComponent(provider)}`
        );
      } else {
        router.push(
          `/payment/failure?order_ref=${encodeURIComponent(orderRef)}&token=${encodeURIComponent(token)}&status=${outcome}&reason=${encodeURIComponent(
            outcome === "cancelled"
              ? "Customer cancelled payment in sandbox simulator."
              : "Bank declined payment in sandbox simulator."
          )}`
        );
      }
    } catch {
      setError("Network error invoking sandbox endpoint.");
      setSubmitting(null);
    }
  }

  return (
    <div className="mx-auto max-w-2xl border border-[#C9BFB0] bg-[#FFFFFF] p-8 sm:p-10">
      <div className="inline-flex items-center gap-2 border border-[#9A7B4F]/40 bg-[#F3EFE7] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-[#9A7B4F]">
        <ShieldAlert className="h-3.5 w-3.5" />
        Local Sandbox Simulator ({provider.toUpperCase()})
      </div>

      <h1 className="mt-4 font-editorial text-3xl sm:text-4xl font-medium text-[#1C1B19]">
        Simulated Gateway Checkout
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-[#59554E]">
        Merchant API keys for <span className="font-semibold uppercase">{provider}</span> are not configured in this sandbox environment. Select an outcome below to exercise the real server-side order reconciliation, stock reservation, and tracking pipeline.
      </p>

      <div className="mt-5 border border-[#E2DBD0] bg-[#FAF8F4] p-4 text-xs font-mono space-y-1 text-[#59554E]">
        <div>Order Reference: {orderRef || "Missing"}</div>
        <div>Simulated Gateway ID: {providerOrderId || "Missing"}</div>
      </div>

      {error && (
        <div className="mt-4 flex items-center gap-2 border border-[#8B2E2E]/40 bg-[#FDF6F6] p-3 text-xs text-[#8B2E2E]">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          disabled={Boolean(submitting)}
          onClick={() => triggerOutcome("paid")}
          className="flex items-center justify-center gap-2 bg-[#243B31] px-4 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF8F4] hover:bg-[#1A2C24] disabled:opacity-50"
        >
          <CheckCircle2 className="h-4 w-4" />
          {submitting === "paid" ? "Confirming..." : "Simulate Success (Paid)"}
        </button>

        <button
          type="button"
          disabled={Boolean(submitting)}
          onClick={() => triggerOutcome("pending")}
          className="flex items-center justify-center gap-2 border border-[#9A7B4F] bg-[#F3EFE7] px-4 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#1C1B19] hover:bg-[#EAE3D5] disabled:opacity-50"
        >
          <Clock className="h-4 w-4" />
          {submitting === "pending" ? "Recording..." : "Simulate Pending"}
        </button>

        <button
          type="button"
          disabled={Boolean(submitting)}
          onClick={() => triggerOutcome("failed")}
          className="flex items-center justify-center gap-2 border border-[#8B2E2E]/50 bg-[#FDF6F6] px-4 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#8B2E2E] hover:bg-[#FAEAEA] disabled:opacity-50"
        >
          <XCircle className="h-4 w-4" />
          {submitting === "failed" ? "Releasing..." : "Simulate Failure"}
        </button>

        <button
          type="button"
          disabled={Boolean(submitting)}
          onClick={() => triggerOutcome("cancelled")}
          className="flex items-center justify-center gap-2 border border-[#C9BFB0] bg-transparent px-4 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#59554E] hover:text-[#1C1B19] disabled:opacity-50"
        >
          Cancel &amp; Release Stock
        </button>
      </div>
    </div>
  );
}

export default function SandboxSimulatorPage() {
  return (
    <div className="bg-[#FAF8F4] px-4 py-14 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="mx-auto max-w-2xl h-64 border border-[#E2DBD0] bg-[#F3EFE7] animate-pulse" />
        }
      >
        <SandboxSimulatorInner />
      </Suspense>
    </div>
  );
}
