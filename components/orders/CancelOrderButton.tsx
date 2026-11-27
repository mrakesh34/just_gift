"use client";

import React, { useState } from "react";
import { AlertTriangle, XCircle } from "lucide-react";
import type { SanitizedPublicOrder } from "@/lib/orders";

interface CancelOrderButtonProps {
  orderRef: string;
  trackingToken?: string;
  isPaidOnline: boolean;
  onCancelled?: (updatedOrder: SanitizedPublicOrder, requiresManualRefund: boolean) => void;
  compact?: boolean;
}

export function CancelOrderButton({
  orderRef,
  trackingToken,
  isPaidOnline,
  onCancelled,
  compact = false,
}: CancelOrderButtonProps) {
  const [confirming, setConfirming] = useState(false);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConfirmCancel() {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/orders/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderRef,
          ...(trackingToken ? { trackingToken } : {}),
          reason: reason.trim(),
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        requiresManualRefund?: boolean;
        order?: SanitizedPublicOrder;
      };
      if (!res.ok || !json.ok || !json.order) {
        setError(json.error ?? "Unable to cancel this order.");
        setSubmitting(false);
        return;
      }

      setConfirming(false);
      setSubmitting(false);
      onCancelled?.(json.order, Boolean(json.requiresManualRefund));
    } catch {
      setError("Network error cancelling order. Please try again.");
      setSubmitting(false);
    }
  }

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className={
          compact
            ? "inline-flex items-center gap-1.5 border border-[#8B2E2E] bg-[#FFFFFF] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#8B2E2E] hover:bg-[#FDF6F6] transition-colors"
            : "inline-flex items-center gap-2 border-2 border-[#8B2E2E] bg-[#FFFFFF] px-6 py-3.5 text-sm font-semibold uppercase tracking-[0.12em] text-[#8B2E2E] hover:bg-[#FDF6F6] transition-colors"
        }
      >
        <XCircle className="h-4 w-4" />
        Cancel Order
      </button>
    );
  }

  return (
    <div className="w-full border-2 border-[#8B2E2E]/50 bg-[#FDF6F6] p-4 sm:p-5 text-left text-[#1C1B19]">
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="h-5 w-5 shrink-0 text-[#8B2E2E] mt-0.5" />
        <div className="flex-1">
          <p className="text-sm sm:text-base font-semibold text-[#1C1B19]">
            Confirm cancellation for {orderRef}?
          </p>
          <p className="mt-1 text-xs sm:text-sm text-[#59554E]">
            {isPaidOnline
              ? "Your order will be cancelled immediately. Refunds are not triggered automatically on the payment gateway—our team will process your refund manually within 5–7 business days."
              : "Your order will be cancelled immediately and reserved inventory will be released."}
          </p>

          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            maxLength={240}
            placeholder="Optional reason (e.g. ordered by mistake, change in plan)"
            className="mt-3 w-full border border-[#C9BFB0] bg-[#FFFFFF] px-3 py-2 text-sm text-[#1C1B19] focus:border-[#8B2E2E] focus:outline-none"
          />

          {error && (
            <p className="mt-2 text-xs sm:text-sm font-medium text-[#8B2E2E]">{error}</p>
          )}

          <div className="mt-3 flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={submitting}
              onClick={handleConfirmCancel}
              className="bg-[#8B2E2E] px-5 py-2.5 text-xs sm:text-sm font-semibold uppercase tracking-[0.1em] text-[#FAF8F4] hover:bg-[#6E2222] disabled:opacity-50"
            >
              {submitting ? "Cancelling..." : "Yes, Cancel Order"}
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => {
                setConfirming(false);
                setError(null);
              }}
              className="border border-[#C9BFB0] bg-[#FFFFFF] px-5 py-2.5 text-xs sm:text-sm font-medium uppercase tracking-[0.1em] text-[#1C1B19]"
            >
              Keep Order
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
