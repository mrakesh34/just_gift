import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";
import { getSessionUser } from "@/lib/auth/session";
import { getCommerceConfig } from "@/lib/config/commerce";
import { getEnvironmentReadiness } from "@/lib/config/env";
import { getStoreRepository } from "@/lib/database";

export const metadata: Metadata = {
  title: "Checkout",
  description:
    "Complete your order with Indian delivery validation, secure Online Payment, or Cash on Delivery (COD).",
  robots: { index: false, follow: false },
};

async function CheckoutServerContent() {
  await connection();
  const commerce = getCommerceConfig();
  const readiness = getEnvironmentReadiness();
  const sessionUser = await getSessionUser();

  let prefillName = sessionUser?.fullName ?? "";
  let prefillPhone = sessionUser?.phone ?? "";
  let prefillAddress = sessionUser?.defaultAddress ?? null;

  if (sessionUser && (!prefillAddress || !prefillPhone)) {
    try {
      const userOrders = await getStoreRepository().getOrdersForUser(
        sessionUser.id,
        sessionUser.email
      );
      const latestOrder = [...userOrders].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )[0];
      if (latestOrder) {
        if (!prefillAddress) prefillAddress = latestOrder.shippingAddress;
        if (!prefillPhone) prefillPhone = latestOrder.customerPhone;
        if (!prefillName) prefillName = latestOrder.customerName;
      }
    } catch {
      // Ignore fallback order lookup errors on checkout load
    }
  }

  const cashfreeEnabled =
    readiness.paymentEnv === "sandbox" ? true : readiness.cashfreeConfigured;
  const razorpayEnabled =
    readiness.paymentEnv === "sandbox" ? true : readiness.razorpayConfigured;
  const onlinePaymentEnabled = cashfreeEnabled || razorpayEnabled;

  const onlinePaymentModeLabel = readiness.onlinePaymentConfigured
    ? `${readiness.paymentEnv === "production" ? "Live" : "Sandbox"} Checkout Active`
    : readiness.onlinePaymentSandboxSimulation
      ? "Local Sandbox Simulator"
      : "Currently Unavailable";

  return (
    <CheckoutClient
      config={{
        freeShippingThresholdPaise: commerce.freeShippingThresholdPaise,
        standardShippingPaise: commerce.standardShippingPaise,
        giftWrapPaise: commerce.giftWrapPaise,
        taxRateBps: commerce.taxRateBps,
        taxInclusive: commerce.taxInclusive,
        paymentEnv: readiness.paymentEnv,
        onlinePaymentEnabled,
        cashfreeEnabled,
        razorpayEnabled,
        onlinePaymentModeLabel,
        codEnabled: readiness.codEnabled,
        initialUser: sessionUser
          ? {
              fullName: prefillName,
              email: sessionUser.email,
              phone: prefillPhone,
              defaultAddress: prefillAddress,
            }
          : null,
      }}
    />
  );
}

export default function CheckoutPage() {
  return (
    <div className="bg-[#F8F5EE] min-h-[calc(100vh-110px)]">
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
        <Suspense
          fallback={
            <div className="h-[520px] rounded-xl border border-[#E2DBD0] bg-[#FFFFFF] animate-pulse" />
          }
        >
          <CheckoutServerContent />
        </Suspense>
      </div>
    </div>
  );
}
