"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { PackageSearch } from "lucide-react";

export default function OrderTrackingLookupPage() {
  const router = useRouter();
  const [orderRef, setOrderRef] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(
        `/api/tracking?order_ref=${encodeURIComponent(orderRef.trim().toUpperCase())}&email=${encodeURIComponent(email.trim().toLowerCase())}`
      );
      const json = (await res.json()) as {
        ok?: boolean;
        trackingToken?: string;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.trackingToken) {
        setError(json.error ?? "No matching order found.");
        setLoading(false);
        return;
      }
      router.push(
        `/order/${encodeURIComponent(orderRef.trim().toUpperCase())}?token=${encodeURIComponent(json.trackingToken)}`
      );
    } catch {
      setError("Unable to reach tracking service right now.");
      setLoading(false);
    }
  }

  return (
    <div className="bg-[#FAF8F4]">
      <section className="border-b border-[#E2DBD0] bg-[#F3EFE7]">
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A7B4F]">
            Order Verification &amp; Dispatch
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-medium text-[#1C1B19]">
            Track Your Order
          </h1>
          <p className="mt-2 text-sm text-[#59554E]">
            Enter your order reference and the email address used during guest checkout.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
        <form
          onSubmit={handleLookup}
          className="border border-[#E2DBD0] bg-[#FFFFFF] p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-center gap-2.5 text-sm font-medium text-[#1C1B19]">
            <PackageSearch className="h-4 w-4 text-[#243B31]" />
            <span>Secure Guest Order Lookup</span>
          </div>

          {error && (
            <p className="border border-[#8B2E2E]/40 bg-[#FDF6F6] p-3 text-xs text-[#8B2E2E]">
              {error}
            </p>
          )}

          <div>
            <label htmlFor="trk-ref" className="block text-xs font-medium text-[#1C1B19]">
              Order Reference *
            </label>
            <input
              id="trk-ref"
              type="text"
              required
              value={orderRef}
              onChange={(e) => setOrderRef(e.target.value)}
              placeholder="e.g. TGE-20261126-A1B2C3"
              className="mt-1.5 w-full border border-[#C9BFB0] bg-[#FAF8F4] px-3.5 py-2.5 font-mono text-sm uppercase text-[#1C1B19] focus:border-[#243B31] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="trk-email" className="block text-xs font-medium text-[#1C1B19]">
              Checkout Email Address *
            </label>
            <input
              id="trk-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.in"
              className="mt-1.5 w-full border border-[#C9BFB0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#1C1B19] focus:border-[#243B31] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#243B31] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF8F4] hover:bg-[#1A2C24] disabled:opacity-50"
          >
            {loading ? "Locating Order..." : "View Order Status"}
          </button>
        </form>
      </div>
    </div>
  );
}
