"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { load as loadCashfree } from "@cashfreepayments/cashfree-js";
import {
  AlertCircle,
  Banknote,
  CheckCircle2,
  CreditCard,
  Gift,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { useCart } from "@/components/cart/CartContext";
import { brandConfig } from "@/lib/config/brand";
import { INDIAN_STATES_AND_UTS } from "@/lib/config/commerce";
import type { PaymentProvider, StoredAddress } from "@/lib/database/types";
import { formatInrFromPaise } from "@/lib/utilities/currency";
import { normalizeIndianMobile } from "@/lib/validation/checkout";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (resp: Record<string, unknown>) => void) => void;
    };
  }
}

interface CheckoutConfigProps {
  freeShippingThresholdPaise: number;
  standardShippingPaise: number;
  giftWrapPaise: number;
  taxRateBps: number;
  taxInclusive: boolean;
  paymentEnv: "sandbox" | "production";
  onlinePaymentEnabled: boolean;
  onlinePaymentModeLabel: string;
  codEnabled: boolean;
  initialUser?: {
    fullName: string;
    email: string;
    phone: string;
    defaultAddress: StoredAddress | null;
  } | null;
}

type PaymentUiState =
  | "idle"
  | "validating_order"
  | "initiating_payment"
  | "redirecting"
  | "processing"
  | "pending_verification"
  | "failed"
  | "cancelled";

async function ensureRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  if (window.Razorpay) return true;
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CheckoutClient({ config }: { config: CheckoutConfigProps }) {
  const router = useRouter();
  const { items, isHydrated, subtotalPaise, clearCart } = useCart();

  // Form state (pre-filled when signed in, guest checkout remains open)
  const [fullName, setFullName] = useState(config.initialUser?.fullName ?? "");
  const [email, setEmail] = useState(config.initialUser?.email ?? "");
  const [phone, setPhone] = useState(config.initialUser?.phone ?? "");
  const [line1, setLine1] = useState(config.initialUser?.defaultAddress?.line1 ?? "");
  const [line2, setLine2] = useState(config.initialUser?.defaultAddress?.line2 ?? "");
  const [locality, setLocality] = useState(config.initialUser?.defaultAddress?.locality ?? "");
  const [city, setCity] = useState(config.initialUser?.defaultAddress?.city ?? "");
  const [state, setState] = useState<string>(
    config.initialUser?.defaultAddress?.state ?? "Maharashtra"
  );
  const [pinCode, setPinCode] = useState(config.initialUser?.defaultAddress?.pinCode ?? "");
  const [landmark, setLandmark] = useState(config.initialUser?.defaultAddress?.landmark ?? "");

  const [billingSame, setBillingSame] = useState(true);
  const [billName, setBillName] = useState("");
  const [billLine1, setBillLine1] = useState("");
  const [billLine2, setBillLine2] = useState("");
  const [billLocality, setBillLocality] = useState("");
  const [billCity, setBillCity] = useState("");
  const [billState, setBillState] = useState<string>("Maharashtra");
  const [billPinCode, setBillPinCode] = useState("");

  const [giftMessage, setGiftMessage] = useState("");
  const [giftWrap, setGiftWrap] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"online" | "cod">(
    config.onlinePaymentEnabled ? "online" : "cod"
  );
  const [acceptedPolicies, setAcceptedPolicies] = useState(false);

  const [uiState, setUiState] = useState<PaymentUiState>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pendingOrderInfo, setPendingOrderInfo] = useState<{
    orderRef: string;
    trackingToken: string;
  } | null>(null);

  const [attemptSeed, setAttemptSeed] = useState<string>(() =>
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`
  );

  const allItemsAreGiftKits = useMemo(
    () => items.length > 0 && items.every((item) => item.productType === "gift_kit"),
    [items]
  );

  const shippingPaise =
    subtotalPaise === 0 || subtotalPaise >= config.freeShippingThresholdPaise
      ? 0
      : config.standardShippingPaise;

  const giftWrapPaise =
    giftWrap && !allItemsAreGiftKits && subtotalPaise > 0
      ? config.giftWrapPaise
      : 0;

  const taxableBasePaise = subtotalPaise + shippingPaise + giftWrapPaise;
  const taxPaise =
    config.taxRateBps > 0
      ? config.taxInclusive
        ? Math.round(
            (taxableBasePaise * config.taxRateBps) / (10000 + config.taxRateBps)
          )
        : Math.round((taxableBasePaise * config.taxRateBps) / 10000)
      : 0;

  const grandTotalPaise =
    config.taxRateBps > 0 && !config.taxInclusive
      ? taxableBasePaise + taxPaise
      : taxableBasePaise;

  const isBusy =
    uiState === "validating_order" ||
    uiState === "initiating_payment" ||
    uiState === "redirecting" ||
    uiState === "processing";

  const validateClientSide = (): string | null => {
    if (items.length === 0) return "Your shopping bag is empty.";
    if (fullName.trim().length < 2) return "Enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return "Enter a valid email address for order confirmation.";
    }
    if (!/^[6-9]\d{9}$/.test(normalizeIndianMobile(phone))) {
      return "Enter a valid 10-digit Indian mobile number (starting with 6–9).";
    }
    if (line1.trim().length < 5) return "Enter your flat/house number and street.";
    if (locality.trim().length < 2) return "Enter your locality or neighbourhood.";
    if (city.trim().length < 2) return "Enter your city.";
    if (!/^[1-9]\d{5}$/.test(pinCode.trim())) {
      return "Enter a valid 6-digit Indian PIN code.";
    }
    if (!billingSame) {
      if (billName.trim().length < 2 || billLine1.trim().length < 5) {
        return "Complete your billing address fields.";
      }
      if (!/^[1-9]\d{5}$/.test(billPinCode.trim())) {
        return "Enter a valid 6-digit billing PIN code.";
      }
    }
    if (!acceptedPolicies) {
      return "Please accept the Terms & Conditions and Return Policy to continue.";
    }
    return null;
  };

  async function handleCheckoutSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isBusy || uiState === "pending_verification") return;

    const validationError = validateClientSide();
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setErrorMessage(null);
    setUiState("validating_order");

    try {
      // 1. Server-side order creation & atomic inventory reservation
      const orderPayload = {
        idempotencyKey: `order_${attemptSeed}`,
        customer: {
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
        },
        shippingAddress: {
          fullName: fullName.trim(),
          line1: line1.trim(),
          line2: line2.trim(),
          locality: locality.trim(),
          city: city.trim(),
          state,
          pinCode: pinCode.trim(),
          landmark: landmark.trim(),
        },
        billingSameAsShipping: billingSame,
        billingAddress: billingSame
          ? undefined
          : {
              fullName: billName.trim(),
              line1: billLine1.trim(),
              line2: billLine2.trim(),
              locality: billLocality.trim(),
              city: billCity.trim(),
              state: billState,
              pinCode: billPinCode.trim(),
              landmark: "",
            },
        giftMessage: giftMessage.trim(),
        giftWrap: allItemsAreGiftKits ? false : giftWrap,
        paymentMethod,
        acceptedPolicies: true,
        items: items.map((item) => ({
          productId: item.productId,
          sku: item.sku,
          quantity: item.quantity,
        })),
      };

      const orderRes = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload),
      });

      const orderData = (await orderRes.json()) as {
        ok?: boolean;
        error?: string;
        trackingToken?: string;
        order?: { orderRef: string; grandTotalPaise: number };
      };

      if (!orderRes.ok || !orderData.ok || !orderData.order || !orderData.trackingToken) {
        setUiState("failed");
        setErrorMessage(
          orderData.error ?? "Unable to reserve items and create order."
        );
        return;
      }

      const { orderRef } = orderData.order;
      const { trackingToken } = orderData;
      setPendingOrderInfo({ orderRef, trackingToken });

      // 2A. Cash on Delivery (COD) confirmed immediately on server
      if (paymentMethod === "cod") {
        setUiState("redirecting");
        clearCart();
        router.push(
          `/payment/success?order_ref=${encodeURIComponent(orderRef)}&token=${encodeURIComponent(trackingToken)}&method=cod`
        );
        return;
      }

      // 2B. Initiate payment session via server-configured online gateway
      setUiState("initiating_payment");
      const paymentRes = await fetch("/api/payments/online/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderRef,
          trackingToken,
          idempotencyKey: `pay_online_${attemptSeed}`,
        }),
      });

      const paymentData = (await paymentRes.json()) as {
        ok?: boolean;
        error?: string;
        session?: {
          provider: PaymentProvider;
          providerOrderId: string;
          paymentSessionId: string | null;
          amountPaise: number;
          currency: "INR";
          mode: "sandbox" | "production";
          isSimulated: boolean;
          publicKey?: string;
          simulatorUrl?: string;
        };
      };

      if (!paymentRes.ok || !paymentData.ok || !paymentData.session) {
        setUiState("failed");
        setErrorMessage(
          paymentData.error ?? "Unable to initiate online payment session."
        );
        setAttemptSeed(crypto.randomUUID());
        return;
      }

      const { session } = paymentData;

      // 3A. Sandbox simulator flow when merchant keys are not supplied
      if (session.isSimulated && session.simulatorUrl) {
        setUiState("redirecting");
        router.push(session.simulatorUrl);
        return;
      }

      // 3B. Redirect / embedded SDK flow handled transparently
      if (session.provider === "cashfree") {
        if (!session.paymentSessionId) {
          setUiState("failed");
          setErrorMessage("Online payment session could not be initialized.");
          return;
        }
        setUiState("redirecting");
        const cashfree = await loadCashfree({
          mode: session.mode,
        });
        if (!cashfree) {
          setUiState("failed");
          setErrorMessage("Unable to initialize online payment in this browser.");
          setAttemptSeed(crypto.randomUUID());
          return;
        }
        const cfResult = await cashfree.checkout({
          paymentSessionId: session.paymentSessionId,
          redirectTarget: "_self",
        });

        if (cfResult?.error) {
          setUiState("failed");
          setErrorMessage(cfResult.error.message ?? "Payment checkout could not open.");
          setAttemptSeed(crypto.randomUUID());
        }
        return;
      }

      // 3C. Modal checkout flow
      const loaded = await ensureRazorpayScript();
      if (!loaded || !window.Razorpay || !session.publicKey) {
        setUiState("failed");
        setErrorMessage(
          "Unable to load online payment checkout. Please check your connection and try again."
        );
        return;
      }

      setUiState("redirecting");
      const rzp = new window.Razorpay({
        key: session.publicKey,
        amount: session.amountPaise,
        currency: session.currency,
        name: brandConfig.name,
        description: `Order ${orderRef}`,
        order_id: session.providerOrderId,
        prefill: {
          name: fullName.trim(),
          email: email.trim(),
          contact: normalizeIndianMobile(phone),
        },
        theme: { color: "#243B31" },
        handler: async (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) => {
          setUiState("processing");
          try {
            const verifyRes = await fetch("/api/payments/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderRef,
                trackingToken,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              }),
            });
            const verifyJson = (await verifyRes.json()) as {
              ok?: boolean;
              status?: string;
              error?: string;
            };

            if (verifyRes.ok && verifyJson.ok && verifyJson.status === "paid") {
              clearCart();
              router.push(
                `/payment/success?order_ref=${encodeURIComponent(orderRef)}&token=${encodeURIComponent(trackingToken)}`
              );
              return;
            }

            if (verifyJson.status === "pending") {
              setUiState("pending_verification");
              return;
            }

            router.push(
              `/payment/failure?order_ref=${encodeURIComponent(orderRef)}&token=${encodeURIComponent(trackingToken)}&reason=${encodeURIComponent(verifyJson.error ?? "Payment verification failed.")}`
            );
          } catch {
            setUiState("pending_verification");
          }
        },
        modal: {
          ondismiss: async () => {
            // Check server status safely in case user closed modal right after UPI confirmation
            try {
              const statusRes = await fetch(
                `/api/payments/status?order_ref=${encodeURIComponent(orderRef)}&token=${encodeURIComponent(trackingToken)}&sync=1`
              );
              const statusJson = (await statusRes.json()) as {
                ok?: boolean;
                order?: { paymentStatus: string };
              };
              if (statusJson.order?.paymentStatus === "paid") {
                clearCart();
                router.push(
                  `/payment/success?order_ref=${encodeURIComponent(orderRef)}&token=${encodeURIComponent(trackingToken)}`
                );
                return;
              }
              if (statusJson.order?.paymentStatus === "pending") {
                setUiState("pending_verification");
                return;
              }
            } catch {
              // ignore network errors on modal close
            }
            setUiState("cancelled");
            setAttemptSeed(crypto.randomUUID());
          },
        },
      });

      rzp.on("payment.failed", (resp) => {
        const desc =
          (resp?.error as { description?: string } | undefined)?.description ??
          "Payment declined by issuing bank or wallet.";
        setUiState("failed");
        setErrorMessage(desc);
        setAttemptSeed(crypto.randomUUID());
      });

      rzp.open();
    } catch {
      setUiState("failed");
      setErrorMessage("A network error occurred while preparing your order.");
    }
  }

  if (!isHydrated) {
    return <div className="h-96 border border-[#E2DBD0] bg-[#F3EFE7] animate-pulse" />;
  }

  if (items.length === 0) {
    return (
      <div className="border border-[#E2DBD0] bg-[#FFFFFF] p-12 text-center">
        <h2 className="font-editorial text-3xl text-[#1C1B19]">
          Your bag is empty
        </h2>
        <p className="mt-2 text-sm text-[#59554E]">
          Add a curated gift box or individual object before proceeding to guest checkout.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-block bg-[#243B31] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF8F4]"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleCheckoutSubmit}
      className="grid grid-cols-1 gap-10 lg:grid-cols-12"
      noValidate
    >
      {/* Left Checkout Form */}
      <div className="space-y-8 lg:col-span-7">
        {/* Payment Pending Guard Banner */}
        {uiState === "pending_verification" && pendingOrderInfo && (
          <div className="border border-[#9A7B4F] bg-[#F3EFE7] p-5 text-sm">
            <p className="font-semibold text-[#1C1B19]">
              Payment Pending Gateway Confirmation ({pendingOrderInfo.orderRef})
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#59554E]">
              Your previous payment attempt has not settled yet. To prevent duplicate charges, please check the current payment status before creating a new order.
            </p>
            <Link
              href={`/payment/success?order_ref=${encodeURIComponent(
                pendingOrderInfo.orderRef
              )}&token=${encodeURIComponent(pendingOrderInfo.trackingToken)}`}
              className="mt-3 inline-block bg-[#243B31] px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] text-[#FAF8F4]"
            >
              Check Payment Status
            </Link>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-3 border border-[#8B2E2E]/40 bg-[#FDF6F6] p-4 text-sm text-[#8B2E2E]"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {uiState === "cancelled" && !errorMessage && (
          <div className="border border-[#9A7B4F]/40 bg-[#F3EFE7] p-4 text-xs text-[#1C1B19]">
            Online payment was dismissed. Your cart remains intact—you can retry Online Payment or switch to Cash on Delivery (COD) whenever ready.
          </div>
        )}

        {/* 1. Customer Contact */}
        <section className="border border-[#E2DBD0] bg-[#FFFFFF] p-6 sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2DBD0] pb-4">
            <h2 className="font-editorial text-2xl font-medium text-[#1C1B19]">
              1. {config.initialUser ? "Contact Details" : "Guest Contact Details"}
            </h2>
            {config.initialUser ? (
              <span className="text-[11px] uppercase tracking-[0.14em] text-[#243B31]">
                Signed in as {config.initialUser.email}
              </span>
            ) : (
              <Link
                href="/login?next=/checkout"
                className="text-[11px] uppercase tracking-[0.14em] text-[#243B31] hover:underline"
              >
                Sign in or continue as guest
              </Link>
            )}
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="chk-fullname" className="block text-xs font-medium text-[#1C1B19]">
                Full Name *
              </label>
              <input
                id="chk-fullname"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Aarav Mehta"
                className="mt-1.5 w-full border border-[#C9BFB0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#1C1B19] focus:border-[#243B31] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="chk-email" className="block text-xs font-medium text-[#1C1B19]">
                Email Address *
              </label>
              <input
                id="chk-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="aarav@company.in"
                className="mt-1.5 w-full border border-[#C9BFB0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#1C1B19] focus:border-[#243B31] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="chk-phone" className="block text-xs font-medium text-[#1C1B19]">
                Indian Mobile Number *
              </label>
              <div className="mt-1.5 flex">
                <span className="inline-flex items-center border border-r-0 border-[#C9BFB0] bg-[#F3EFE7] px-3 text-xs font-medium text-[#59554E]">
                  +91
                </span>
                <input
                  id="chk-phone"
                  type="tel"
                  required
                  inputMode="numeric"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876543210"
                  className="w-full border border-[#C9BFB0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#1C1B19] focus:border-[#243B31] focus:outline-none"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 2. Indian Shipping Address */}
        <section className="border border-[#E2DBD0] bg-[#FFFFFF] p-6 sm:p-8">
          <div className="border-b border-[#E2DBD0] pb-4">
            <h2 className="font-editorial text-2xl font-medium text-[#1C1B19]">
              2. Indian Delivery Address
            </h2>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="chk-line1" className="block text-xs font-medium text-[#1C1B19]">
                Flat, House / Building &amp; Street *
              </label>
              <input
                id="chk-line1"
                type="text"
                required
                value={line1}
                onChange={(e) => setLine1(e.target.value)}
                placeholder="Suite 402, Maker Chambers IV, Nariman Point"
                className="mt-1.5 w-full border border-[#C9BFB0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#1C1B19] focus:border-[#243B31] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="chk-line2" className="block text-xs font-medium text-[#1C1B19]">
                Address Line 2 (Optional)
              </label>
              <input
                id="chk-line2"
                type="text"
                value={line2}
                onChange={(e) => setLine2(e.target.value)}
                placeholder="Floor, Wing, or Company Name"
                className="mt-1.5 w-full border border-[#C9BFB0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#1C1B19] focus:border-[#243B31] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="chk-locality" className="block text-xs font-medium text-[#1C1B19]">
                Locality / Area *
              </label>
              <input
                id="chk-locality"
                type="text"
                required
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                placeholder="Indiranagar / Bandra West"
                className="mt-1.5 w-full border border-[#C9BFB0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#1C1B19] focus:border-[#243B31] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="chk-city" className="block text-xs font-medium text-[#1C1B19]">
                City / Town *
              </label>
              <input
                id="chk-city"
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Mumbai / Bengaluru"
                className="mt-1.5 w-full border border-[#C9BFB0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#1C1B19] focus:border-[#243B31] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="chk-state" className="block text-xs font-medium text-[#1C1B19]">
                State / Union Territory *
              </label>
              <select
                id="chk-state"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="mt-1.5 w-full border border-[#C9BFB0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#1C1B19] focus:border-[#243B31] focus:outline-none"
              >
                {INDIAN_STATES_AND_UTS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="chk-pin" className="block text-xs font-medium text-[#1C1B19]">
                6-Digit PIN Code *
              </label>
              <input
                id="chk-pin"
                type="text"
                required
                inputMode="numeric"
                maxLength={6}
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ""))}
                placeholder="400021"
                className="mt-1.5 w-full border border-[#C9BFB0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm tabular-nums text-[#1C1B19] focus:border-[#243B31] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="chk-landmark" className="block text-xs font-medium text-[#1C1B19]">
                Landmark (Optional)
              </label>
              <input
                id="chk-landmark"
                type="text"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder="Near Metro Station / Opposite Pavilion"
                className="mt-1.5 w-full border border-[#C9BFB0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#1C1B19] focus:border-[#243B31] focus:outline-none"
              />
            </div>
          </div>

          {/* Billing Address Selection */}
          <div className="mt-6 border-t border-[#E2DBD0] pt-5">
            <label className="flex items-center gap-2.5 cursor-pointer text-xs font-medium text-[#1C1B19]">
              <input
                type="checkbox"
                checked={billingSame}
                onChange={(e) => setBillingSame(e.target.checked)}
                className="h-4 w-4 accent-[#243B31]"
              />
              <span>Billing address is the same as delivery address</span>
            </label>

            {!billingSame && (
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 border border-[#E2DBD0] bg-[#FAF8F4] p-4">
                <div className="sm:col-span-2">
                  <label htmlFor="bill-name" className="block text-xs font-medium">
                    Billing Name / Company *
                  </label>
                  <input
                    id="bill-name"
                    type="text"
                    value={billName}
                    onChange={(e) => setBillName(e.target.value)}
                    className="mt-1 w-full border border-[#C9BFB0] bg-[#FFFFFF] px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="bill-line1" className="block text-xs font-medium">
                    Billing Address Line 1 *
                  </label>
                  <input
                    id="bill-line1"
                    type="text"
                    value={billLine1}
                    onChange={(e) => setBillLine1(e.target.value)}
                    className="mt-1 w-full border border-[#C9BFB0] bg-[#FFFFFF] px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="bill-line2" className="block text-xs font-medium">
                    Billing Address Line 2 (Optional)
                  </label>
                  <input
                    id="bill-line2"
                    type="text"
                    value={billLine2}
                    onChange={(e) => setBillLine2(e.target.value)}
                    className="mt-1 w-full border border-[#C9BFB0] bg-[#FFFFFF] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="bill-locality" className="block text-xs font-medium">
                    Locality *
                  </label>
                  <input
                    id="bill-locality"
                    type="text"
                    value={billLocality}
                    onChange={(e) => setBillLocality(e.target.value)}
                    className="mt-1 w-full border border-[#C9BFB0] bg-[#FFFFFF] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="bill-city" className="block text-xs font-medium">
                    City *
                  </label>
                  <input
                    id="bill-city"
                    type="text"
                    value={billCity}
                    onChange={(e) => setBillCity(e.target.value)}
                    className="mt-1 w-full border border-[#C9BFB0] bg-[#FFFFFF] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="bill-state" className="block text-xs font-medium">
                    State *
                  </label>
                  <select
                    id="bill-state"
                    value={billState}
                    onChange={(e) => setBillState(e.target.value)}
                    className="mt-1 w-full border border-[#C9BFB0] bg-[#FFFFFF] px-3 py-2 text-sm"
                  >
                    {INDIAN_STATES_AND_UTS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="bill-pin" className="block text-xs font-medium">
                    PIN Code *
                  </label>
                  <input
                    id="bill-pin"
                    type="text"
                    maxLength={6}
                    value={billPinCode}
                    onChange={(e) => setBillPinCode(e.target.value.replace(/\D/g, ""))}
                    className="mt-1 w-full border border-[#C9BFB0] bg-[#FFFFFF] px-3 py-2 text-sm"
                  />
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 3. Gift Note & Packaging */}
        <section className="border border-[#E2DBD0] bg-[#FFFFFF] p-6 sm:p-8">
          <div className="flex items-center gap-2 border-b border-[#E2DBD0] pb-4">
            <Gift className="h-4 w-4 text-[#243B31]" />
            <h2 className="font-editorial text-2xl font-medium text-[#1C1B19]">
              3. Gift Note &amp; Presentation
            </h2>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="chk-gift-note" className="block text-xs font-medium text-[#1C1B19]">
                Complimentary Printed Gift Message (Optional)
              </label>
              <textarea
                id="chk-gift-note"
                rows={3}
                maxLength={280}
                value={giftMessage}
                onChange={(e) => setGiftMessage(e.target.value)}
                placeholder="Add a personal greeting or welcome note to be enclosed on linen card..."
                className="mt-1.5 w-full border border-[#C9BFB0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#1C1B19] focus:border-[#243B31] focus:outline-none"
              />
              <p className="mt-1 text-right text-[11px] text-[#787268]">
                {giftMessage.length}/280 characters
              </p>
            </div>

            {allItemsAreGiftKits ? (
              <p className="flex items-center gap-2 bg-[#F3EFE7] px-4 py-3 text-xs text-[#243B31]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Signature rigid gift box presentation is included at no extra charge for all curated gift kits in your bag.
              </p>
            ) : (
              <label className="flex items-start gap-3 border border-[#E2DBD0] bg-[#F3EFE7] p-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={giftWrap}
                  onChange={(e) => setGiftWrap(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#243B31]"
                />
                <div className="text-xs">
                  <span className="font-semibold text-[#1C1B19]">
                    Upgrade to Signature Rigid Gift Box &amp; Cotton Ribbon (+
                    {formatInrFromPaise(config.giftWrapPaise)})
                  </span>
                  <p className="mt-1 text-[#59554E]">
                    Wraps individual items inside a presentation keepsake box with wax-sealed linen card.
                  </p>
                </div>
              </label>
            )}
          </div>
        </section>

        {/* 4. Payment Gateway Selection */}
        <section className="border border-[#E2DBD0] bg-[#FFFFFF] p-6 sm:p-8">
          <div className="flex items-center justify-between border-b border-[#E2DBD0] pb-4">
            <h2 className="font-editorial text-2xl font-medium text-[#1C1B19]">
              4. Payment Method
            </h2>
            <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-[#243B31]">
              <Lock className="h-3.5 w-3.5" />
              {config.paymentEnv === "production" ? "Live Mode" : "Sandbox Mode"}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {config.onlinePaymentEnabled && (
              <button
                type="button"
                onClick={() => setPaymentMethod("online")}
                className={`flex flex-col items-start border p-4 text-left transition-colors ${
                  paymentMethod === "online"
                    ? "border-[#243B31] bg-[#F3EFE7] ring-1 ring-[#243B31]"
                    : "border-[#C9BFB0] bg-[#FAF8F4] hover:border-[#1C1B19]"
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="text-sm font-semibold text-[#1C1B19]">
                    Online Payment
                  </span>
                  <CreditCard className="h-4 w-4 text-[#243B31]" />
                </div>
                <p className="mt-1.5 text-xs text-[#59554E]">
                  UPI (GPay, PhonePe, Paytm), Visa/Mastercard/RuPay, NetBanking &amp; Wallets.
                </p>
                <span className="mt-3 text-[10px] font-mono uppercase tracking-wider text-[#9A7B4F]">
                  {config.onlinePaymentModeLabel}
                </span>
              </button>
            )}

            {config.codEnabled && (
              <button
                type="button"
                onClick={() => setPaymentMethod("cod")}
                className={`flex flex-col items-start border p-4 text-left transition-colors ${
                  paymentMethod === "cod"
                    ? "border-[#243B31] bg-[#F3EFE7] ring-1 ring-[#243B31]"
                    : "border-[#C9BFB0] bg-[#FAF8F4] hover:border-[#1C1B19]"
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="text-sm font-semibold text-[#1C1B19]">
                    Cash on Delivery (COD)
                  </span>
                  <Banknote className="h-4 w-4 text-[#243B31]" />
                </div>
                <p className="mt-1.5 text-xs text-[#59554E]">
                  Pay by cash or UPI at your doorstep when your order arrives.
                </p>
                <span className="mt-3 text-[10px] font-mono uppercase tracking-wider text-[#9A7B4F]">
                  Instant Order Confirmation
                </span>
              </button>
            )}
          </div>

          <label className="mt-5 flex items-start gap-2.5 cursor-pointer text-xs text-[#59554E]">
            <input
              type="checkbox"
              checked={acceptedPolicies}
              onChange={(e) => setAcceptedPolicies(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#243B31]"
            />
            <span>
              I agree to the{" "}
              <Link href="/policies/terms" className="text-[#1C1B19] underline">
                Terms &amp; Conditions
              </Link>
              ,{" "}
              <Link href="/policies/returns" className="text-[#1C1B19] underline">
                Return Policy
              </Link>
              , and{" "}
              <Link href="/policies/privacy" className="text-[#1C1B19] underline">
                Privacy Policy
              </Link>
              .
            </span>
          </label>
        </section>
      </div>

      {/* Right Sticky Order Summary */}
      <aside className="lg:col-span-5">
        <div className="lg:sticky lg:top-28 border border-[#E2DBD0] bg-[#F3EFE7] p-6 sm:p-8">
          <h2 className="font-editorial text-2xl font-medium text-[#1C1B19]">
            Order Summary ({items.reduce((s, i) => s + i.quantity, 0)})
          </h2>

          <ul className="mt-5 divide-y divide-[#E2DBD0] max-h-80 overflow-y-auto pr-1">
            {items.map((item) => (
              <li key={item.sku} className="flex items-center gap-3.5 py-3.5">
                <div className="relative h-16 w-14 shrink-0 overflow-hidden border border-[#E2DBD0] bg-[#FAF8F4]">
                  {item.image && (
                    <Image
                      src={item.image}
                      alt={item.productName}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-medium text-[#1C1B19]">
                    {item.productName}
                  </p>
                  <p className="text-xs text-[#59554E]">
                    {item.variantLabel} · Qty {item.quantity}
                  </p>
                </div>
                <p className="text-sm font-medium tabular-nums text-[#1C1B19]">
                  {formatInrFromPaise(item.unitPricePaise * item.quantity)}
                </p>
              </li>
            ))}
          </ul>

          <dl className="mt-5 space-y-2.5 border-t border-[#C9BFB0] pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-[#59554E]">Subtotal</dt>
              <dd className="font-medium tabular-nums">
                {formatInrFromPaise(subtotalPaise)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#59554E]">Insured Shipping</dt>
              <dd className="font-medium tabular-nums">
                {shippingPaise === 0
                  ? "Complimentary"
                  : formatInrFromPaise(shippingPaise)}
              </dd>
            </div>
            {giftWrapPaise > 0 && (
              <div className="flex justify-between">
                <dt className="text-[#59554E]">Signature Gift Box</dt>
                <dd className="font-medium tabular-nums">
                  {formatInrFromPaise(giftWrapPaise)}
                </dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-[#59554E]">
                {config.taxRateBps > 0
                  ? config.taxInclusive
                    ? "Included Tax (Configured)"
                    : "Tax (Configured)"
                  : "Tax Treatment"}
              </dt>
              <dd className="text-xs text-[#59554E] tabular-nums">
                {config.taxRateBps > 0
                  ? formatInrFromPaise(taxPaise)
                  : "Configured at 0% (Review pre-launch)"}
              </dd>
            </div>

            <div className="flex justify-between border-t border-[#C9BFB0] pt-3 text-lg font-semibold text-[#1C1B19]">
              <dt>Total Payable</dt>
              <dd className="tabular-nums">{formatInrFromPaise(grandTotalPaise)}</dd>
            </div>
          </dl>

          <button
            type="submit"
            disabled={isBusy || uiState === "pending_verification"}
            className="mt-6 flex w-full items-center justify-center gap-2 bg-[#243B31] px-6 py-4 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF8F4] hover:bg-[#1A2C24] disabled:cursor-not-allowed disabled:opacity-55 transition-colors"
          >
            {uiState === "validating_order"
              ? "Reserving Stock & Validating..."
              : uiState === "initiating_payment"
                ? "Preparing Secure Payment..."
                : uiState === "redirecting"
                  ? paymentMethod === "cod"
                    ? "Confirming COD Order..."
                    : "Launching Secure Checkout..."
                  : uiState === "processing"
                    ? "Verifying Payment Signature..."
                    : paymentMethod === "cod"
                      ? `Place COD Order (${formatInrFromPaise(grandTotalPaise)})`
                      : `Pay ${formatInrFromPaise(grandTotalPaise)} Online`}
          </button>

          <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-[#59554E]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#243B31]" />
            <span>
              Amounts are recalculated &amp; verified server-side prior to charge.
            </span>
          </div>
        </div>
      </aside>
    </form>
  );
}
