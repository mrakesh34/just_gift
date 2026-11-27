import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";
import { getSessionUser } from "@/lib/auth/session";
import { getCommerceConfig } from "@/lib/config/commerce";
import { getEnvironmentReadiness } from "@/lib/config/env";

export const metadata: Metadata = {
  title: "Guest Checkout",
  description:
    "Complete your order with Indian delivery validation, secure Online Payment, or Cash on Delivery (COD).",
  robots: { index: false, follow: false },
};

async function CheckoutServerContent() {
  await connection();
  const commerce = getCommerceConfig();
  const readiness = getEnvironmentReadiness();
  const sessionUser = await getSessionUser();

  const onlinePaymentEnabled =
    readiness.paymentEnv === "sandbox" ? true : readiness.onlinePaymentConfigured;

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
        onlinePaymentModeLabel,
        codEnabled: readiness.codEnabled,
        initialUser: sessionUser
          ? {
              fullName: sessionUser.fullName,
              email: sessionUser.email,
              phone: sessionUser.phone ?? "",
              defaultAddress: sessionUser.defaultAddress,
            }
          : null,
      }}
    />
  );
}

export default function CheckoutPage() {
  return (
    <div className="bg-[#FAF8F4]">
      <section className="border-b border-[#E2DBD0] bg-[#F3EFE7]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A7B4F]">
            Secure Guest Checkout · INR
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-medium text-[#1C1B19]">
            Delivery &amp; Payment
          </h1>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <Suspense
          fallback={
            <div className="h-96 border border-[#E2DBD0] bg-[#F3EFE7] animate-pulse" />
          }
        >
          <CheckoutServerContent />
        </Suspense>
      </div>
    </div>
  );
}
