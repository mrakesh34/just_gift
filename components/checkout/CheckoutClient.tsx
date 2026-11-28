"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { load as loadCashfree } from "@cashfreepayments/cashfree-js";
import {
  AlertCircle,
  ArrowLeft,
  Banknote,
  CheckCircle2,
  CreditCard,
  Gift,
  Lock,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  Truck,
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
  cashfreeEnabled: boolean;
  razorpayEnabled: boolean;
  onlinePaymentModeLabel: string;
  codEnabled: boolean;
  initialUser?: {
    fullName: string;
    email: string;
    phone: string;
    defaultAddress: StoredAddress | null;
  } | null;
}

interface SavedCheckoutDetails {
  fullName: string;
  email: string;
  phone: string;
  line1: string;
  line2: string;
  locality: string;
  city: string;
  state: string;
  pinCode: string;
  landmark: string;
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

const SAVED_DETAILS_KEY = "ke_checkout_saved_details_v1";

function readSavedCheckoutDetails(): Partial<SavedCheckoutDetails> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SAVED_DETAILS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedCheckoutDetails>;
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

function writeSavedCheckoutDetails(details: SavedCheckoutDetails) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SAVED_DETAILS_KEY, JSON.stringify(details));
  } catch {
    // ignore storage quota errors
  }
}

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

const INPUT_CLASS =
  "mt-1 w-full rounded-lg border border-[#D5CCC0] bg-[#FCFBF8] px-3 py-2 text-sm text-[#1C1B19] placeholder:text-[#968F84] transition-colors focus:border-[#243B31] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#243B31]/10";

const LABEL_CLASS =
  "block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#4A4640]";

export function CheckoutClient({ config }: { config: CheckoutConfigProps }) {
  const { items, isHydrated } = useCart();

  if (!isHydrated) {
    return (
      <div className="h-[520px] rounded-xl border border-[#E2DBD0] bg-[#FFFFFF] animate-pulse" />
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-[#DED6C8] bg-[#FFFFFF] p-10 text-center shadow-sm">
        <h2 className="font-editorial text-3xl font-semibold text-[#1C1B19]">
          Your shopping bag is empty
        </h2>
        <p className="mt-2 text-sm text-[#59554E]">
          Add a timepiece or curated gift box before proceeding to checkout.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#243B31] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F4] hover:bg-[#1A2C24] transition-colors"
        >
          Browse Catalogue
        </Link>
      </div>
    );
  }

  const savedDetails = readSavedCheckoutDetails();
  return <CheckoutFormContent config={config} savedDetails={savedDetails} />;
}

function CheckoutFormContent({
  config,
  savedDetails,
}: {
  config: CheckoutConfigProps;
  savedDetails: Partial<SavedCheckoutDetails> | null;
}) {
  const router = useRouter();
  const { items, subtotalPaise, updateQuantity, removeItem, clearCart } = useCart();

  // Contact & delivery state pre-filled from signed-in account or saved browser details
  const [fullName, setFullName] = useState(
    config.initialUser?.fullName || savedDetails?.fullName || ""
  );
  const [email, setEmail] = useState(
    config.initialUser?.email || savedDetails?.email || ""
  );
  const [phone, setPhone] = useState(
    config.initialUser?.phone || savedDetails?.phone || ""
  );
  const [line1, setLine1] = useState(
    config.initialUser?.defaultAddress?.line1 || savedDetails?.line1 || ""
  );
  const [line2, setLine2] = useState(
    config.initialUser?.defaultAddress?.line2 || savedDetails?.line2 || ""
  );
  const [locality, setLocality] = useState(
    config.initialUser?.defaultAddress?.locality || savedDetails?.locality || ""
  );
  const [city, setCity] = useState(
    config.initialUser?.defaultAddress?.city || savedDetails?.city || ""
  );
  const [state, setState] = useState<string>(
    config.initialUser?.defaultAddress?.state || savedDetails?.state || "Odisha"
  );
  const [pinCode, setPinCode] = useState(
    config.initialUser?.defaultAddress?.pinCode || savedDetails?.pinCode || ""
  );
  const [landmark, setLandmark] = useState(
    config.initialUser?.defaultAddress?.landmark || savedDetails?.landmark || ""
  );
  const [hasPrefilledData, setHasPrefilledData] = useState(
    Boolean(
      config.initialUser?.defaultAddress?.line1 ||
        config.initialUser?.phone ||
        savedDetails?.line1 ||
        savedDetails?.phone
    )
  );

  const [giftMessage, setGiftMessage] = useState("");
  const [giftWrap, setGiftWrap] = useState(false);
  const [acceptedPolicies, setAcceptedPolicies] = useState(true);
  const [activeMethod, setActiveMethod] = useState<"cashfree" | "razorpay" | "cod">("cashfree");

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

  const giftWrapPaise =
    giftWrap && !allItemsAreGiftKits && subtotalPaise > 0
      ? config.giftWrapPaise
      : 0;

  const grandTotalPaise = subtotalPaise + giftWrapPaise;
  const totalQuantity = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const isBusy =
    uiState === "validating_order" ||
    uiState === "initiating_payment" ||
    uiState === "redirecting" ||
    uiState === "processing";

  function handleClearPrefilled() {
    setFullName("");
    setEmail("");
    setPhone("");
    setLine1("");
    setLine2("");
    setLocality("");
    setCity("");
    setPinCode("");
    setLandmark("");
    setHasPrefilledData(false);
  }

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
    if (!acceptedPolicies) {
      return "Please accept the Terms & Conditions and Return Policy to continue.";
    }
    return null;
  };

  async function submitCheckout(selectedMethod: "cashfree" | "razorpay" | "cod") {
    if (isBusy || uiState === "pending_verification") return;

    const validationError = validateClientSide();
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    // Save contact and delivery details for future orders
    writeSavedCheckoutDetails({
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      line1: line1.trim(),
      line2: line2.trim(),
      locality: locality.trim(),
      city: city.trim(),
      state,
      pinCode: pinCode.trim(),
      landmark: landmark.trim(),
    });

    setActiveMethod(selectedMethod);
    setErrorMessage(null);
    setUiState("validating_order");

    try {
      const orderPayload = {
        idempotencyKey: `order_${selectedMethod}_${attemptSeed}`,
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
        billingSameAsShipping: true,
        giftMessage: giftMessage.trim(),
        giftWrap: allItemsAreGiftKits ? false : giftWrap,
        paymentMethod: selectedMethod,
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
          orderData.error ?? "Unable to create your order."
        );
        return;
      }

      const { orderRef } = orderData.order;
      const { trackingToken } = orderData;
      setPendingOrderInfo({ orderRef, trackingToken });

      // Cash on Delivery (COD) confirmed immediately on server
      if (selectedMethod === "cod") {
        setUiState("redirecting");
        clearCart();
        router.push(
          `/payment/success?order_ref=${encodeURIComponent(orderRef)}&token=${encodeURIComponent(trackingToken)}&method=cod`
        );
        return;
      }

      // Initiate Online Payment session for selected gateway (Cashfree or Razorpay)
      setUiState("initiating_payment");
      const paymentEndpoint =
        selectedMethod === "razorpay"
          ? "/api/payments/razorpay/create"
          : "/api/payments/cashfree/create";
      const paymentRes = await fetch(paymentEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderRef,
          trackingToken,
          idempotencyKey: `pay_${selectedMethod}_${attemptSeed}`,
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

      if (session.isSimulated && session.simulatorUrl) {
        setUiState("redirecting");
        router.push(session.simulatorUrl);
        return;
      }

      if (session.provider === "cashfree") {
        if (!session.paymentSessionId) {
          setUiState("failed");
          setErrorMessage("Online payment session could not be initialized.");
          return;
        }
        setUiState("redirecting");
        const cashfree = await loadCashfree({ mode: session.mode });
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
        remember_customer: false,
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
            try {
              const statusRes = await fetch(
                `/api/payments/status?order_ref=${encodeURIComponent(orderRef)}&token=${encodeURIComponent(trackingToken)}&sync=1`
              );
              const statusJson = (await statusRes.json()) as {
                ok?: boolean;
                order?: { paymentStatus: string; orderStatus: string };
              };
              if (statusJson.order?.paymentStatus === "paid") {
                clearCart();
                router.push(
                  `/payment/success?order_ref=${encodeURIComponent(orderRef)}&token=${encodeURIComponent(trackingToken)}`
                );
                return;
              }
              if (statusJson.order?.paymentStatus === "failed") {
                setUiState("failed");
                setErrorMessage("Payment failed. Your order was not placed.");
                setAttemptSeed(crypto.randomUUID());
                return;
              }
              await fetch("/api/payments/fail", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  orderRef,
                  trackingToken,
                  provider: "razorpay",
                  providerOrderId: session.providerOrderId,
                  status: "cancelled",
                  reason: "Payment window closed before completion.",
                }),
              });
            } catch {
              // ignore network errors on modal close
            }
            setUiState("cancelled");
            setAttemptSeed(crypto.randomUUID());
          },
        },
      });

      rzp.on("payment.failed", async (resp) => {
        const desc =
          (resp?.error as { description?: string } | undefined)?.description ??
          "Payment declined by issuing bank or wallet.";
        try {
          await fetch("/api/payments/fail", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderRef,
              trackingToken,
              provider: "razorpay",
              providerOrderId: session.providerOrderId,
              status: "failed",
              reason: desc,
            }),
          });
        } catch {
          // ignore secondary sync failure
        }
        setUiState("failed");
        setErrorMessage(`${desc} Your order was marked failed.`);
        setAttemptSeed(crypto.randomUUID());
      });

      rzp.open();
    } catch {
      setUiState("failed");
      setErrorMessage("A network error occurred while preparing your order.");
    }
  }

  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    const defaultMethod = config.cashfreeEnabled
      ? "cashfree"
      : config.razorpayEnabled
        ? "razorpay"
        : "cod";
    void submitCheckout(defaultMethod);
  }

  const getGatewayBusyLabel = (gateway: "cashfree" | "razorpay") => {
    const gatewayName = gateway === "razorpay" ? "Razorpay" : "Cashfree";
    if (isBusy && activeMethod === gateway) {
      return uiState === "validating_order"
        ? "Creating Order..."
        : uiState === "initiating_payment"
          ? `Connecting ${gatewayName}...`
          : uiState === "processing"
            ? "Verifying Payment..."
            : `Opening ${gatewayName}...`;
    }
    return `Pay ${formatInrFromPaise(grandTotalPaise)} · ${gatewayName}`;
  };

  const codButtonLabel =
    isBusy && activeMethod === "cod"
      ? uiState === "validating_order"
        ? "Creating Order..."
        : "Confirming COD Order..."
      : `Cash on Delivery (COD) · ${formatInrFromPaise(grandTotalPaise)}`;

  return (
    <div className="space-y-4">
      {/* Compact Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/shop"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#D5CCC0] bg-[#FFFFFF] text-[#1C1B19] hover:border-[#243B31] hover:text-[#243B31] transition-colors"
            aria-label="Continue shopping"
            title="Continue shopping"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="font-editorial text-2xl sm:text-3xl font-semibold tracking-tight text-[#1C1B19] leading-none">
              Express Checkout
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#243B31]/20 bg-[#243B31]/[0.07] px-3 py-1 font-medium text-[#243B31]">
            <Truck className="h-3.5 w-3.5" />
            Free Pan-India Delivery
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD5C7] bg-[#FFFFFF] px-3 py-1 font-medium text-[#59554E]">
            <Lock className="h-3 w-3 text-[#243B31]" />
            256-Bit Encrypted
          </span>
        </div>
      </div>

      {/* Banners */}
      {uiState === "pending_verification" && pendingOrderInfo && (
        <div className="rounded-xl border border-[#9A7B4F] bg-[#FFFDF8] p-4 text-sm shadow-sm">
          <p className="font-semibold text-[#1C1B19]">
            Payment Pending Confirmation ({pendingOrderInfo.orderRef})
          </p>
          <p className="mt-1 text-xs text-[#59554E]">
            Your previous payment attempt is still settling. Check status before creating a new order.
          </p>
          <Link
            href={`/payment/success?order_ref=${encodeURIComponent(
              pendingOrderInfo.orderRef
            )}&token=${encodeURIComponent(pendingOrderInfo.trackingToken)}`}
            className="mt-2.5 inline-block rounded-lg bg-[#243B31] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#FAF8F4]"
          >
            Check Payment Status
          </Link>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-[#8B2E2E]/35 bg-[#FDF6F6] px-4 py-3 text-sm text-[#8B2E2E]"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {uiState === "cancelled" && !errorMessage && (
        <div className="rounded-xl border border-[#9A7B4F]/40 bg-[#FFFDF8] px-4 py-3 text-xs text-[#1C1B19]">
          Online payment was cancelled. Your bag is safe — retry anytime or use Cash on Delivery below.
        </div>
      )}

      {/* Main Single-Screen 2-Column Checkout */}
      <form
        onSubmit={handleFormSubmit}
        className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start"
        noValidate
      >
        {/* Left: Compact Contact, Delivery & Presentation */}
        <div className="space-y-4 lg:col-span-7">
          <section className="rounded-xl border border-[#DED6C8] bg-[#FFFFFF] p-4 sm:p-5 shadow-[0_2px_16px_-6px_rgba(28,27,25,0.07)]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEAE0] pb-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#243B31] text-[#FAF8F4]">
                  <MapPin className="h-3.5 w-3.5" />
                </span>
                <h2 className="font-editorial text-xl font-semibold text-[#1C1B19]">
                  Contact &amp; Delivery Address
                </h2>
              </div>

              <div className="flex items-center gap-3 text-[11px]">
                {hasPrefilledData && (
                  <button
                    type="button"
                    onClick={handleClearPrefilled}
                    className="font-medium text-[#787268] hover:text-[#1C1B19] underline underline-offset-2"
                  >
                    Saved details loaded · Clear
                  </button>
                )}
                {config.initialUser ? (
                  <span className="rounded-full bg-[#243B31]/10 px-2.5 py-0.5 font-medium text-[#243B31]">
                    {config.initialUser.email}
                  </span>
                ) : (
                  <Link
                    href="/login?next=/checkout"
                    className="font-semibold text-[#243B31] hover:underline"
                  >
                    Sign in
                  </Link>
                )}
              </div>
            </div>

            <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-12">
              {/* Row 1: Contact */}
              <div className="sm:col-span-4">
                <label htmlFor="chk-fullname" className={LABEL_CLASS}>
                  Full Name *
                </label>
                <input
                  id="chk-fullname"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aarav Mehta"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="sm:col-span-4">
                <label htmlFor="chk-email" className={LABEL_CLASS}>
                  Email Address *
                </label>
                <input
                  id="chk-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="sm:col-span-4">
                <label htmlFor="chk-phone" className={LABEL_CLASS}>
                  Mobile Number *
                </label>
                <div className="mt-1 flex">
                  <span className="inline-flex items-center rounded-l-lg border border-r-0 border-[#D5CCC0] bg-[#F4EFE6] px-2.5 text-xs font-semibold text-[#59554E]">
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
                    className="w-full rounded-r-lg border border-[#D5CCC0] bg-[#FCFBF8] px-3 py-2 text-sm text-[#1C1B19] placeholder:text-[#968F84] transition-colors focus:border-[#243B31] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#243B31]/10"
                  />
                </div>
              </div>

              {/* Row 2: Primary Address */}
              <div className="sm:col-span-7">
                <label htmlFor="chk-line1" className={LABEL_CLASS}>
                  Flat / House &amp; Street *
                </label>
                <input
                  id="chk-line1"
                  type="text"
                  required
                  value={line1}
                  onChange={(e) => setLine1(e.target.value)}
                  placeholder="House No, Building, Street"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="sm:col-span-5">
                <label htmlFor="chk-locality" className={LABEL_CLASS}>
                  Locality / Area *
                </label>
                <input
                  id="chk-locality"
                  type="text"
                  required
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  placeholder="Neighbourhood / Sector"
                  className={INPUT_CLASS}
                />
              </div>

              {/* Row 3: City / State / PIN */}
              <div className="sm:col-span-4">
                <label htmlFor="chk-city" className={LABEL_CLASS}>
                  City / Town *
                </label>
                <input
                  id="chk-city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Bhubaneswar / Mumbai"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="sm:col-span-5">
                <label htmlFor="chk-state" className={LABEL_CLASS}>
                  State / UT *
                </label>
                <select
                  id="chk-state"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className={INPUT_CLASS}
                >
                  {INDIAN_STATES_AND_UTS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-3">
                <label htmlFor="chk-pin" className={LABEL_CLASS}>
                  PIN Code *
                </label>
                <input
                  id="chk-pin"
                  type="text"
                  required
                  inputMode="numeric"
                  maxLength={6}
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="754132"
                  className={`${INPUT_CLASS} tabular-nums`}
                />
              </div>

              {/* Row 4: Optional Details */}
              <div className="sm:col-span-6">
                <label htmlFor="chk-line2" className={LABEL_CLASS}>
                  Apt / Floor (Optional)
                </label>
                <input
                  id="chk-line2"
                  type="text"
                  value={line2}
                  onChange={(e) => setLine2(e.target.value)}
                  placeholder="Floor, Wing, Company"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="sm:col-span-6">
                <label htmlFor="chk-landmark" className={LABEL_CLASS}>
                  Landmark (Optional)
                </label>
                <input
                  id="chk-landmark"
                  type="text"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="Near Temple / Main Market"
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          </section>

          {/* Compact Gift Note & Presentation Card */}
          <section className="rounded-xl border border-[#DED6C8] bg-[#FFFFFF] p-4 sm:p-5 shadow-[0_2px_16px_-6px_rgba(28,27,25,0.07)]">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EFEAE0]">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#9A7B4F]/15 text-[#9A7B4F]">
                  <Gift className="h-3.5 w-3.5" />
                </span>
                <h2 className="font-editorial text-lg font-semibold text-[#1C1B19]">
                  Gift Note &amp; Presentation
                </h2>
              </div>
              <span className="text-[11px] text-[#787268] tabular-nums">
                {giftMessage.length}/280
              </span>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-stretch">
              <div className={allItemsAreGiftKits ? "sm:col-span-12" : "sm:col-span-6"}>
                <label htmlFor="chk-gift-note" className={LABEL_CLASS}>
                  Printed Gift Card Message (Optional)
                </label>
                <textarea
                  id="chk-gift-note"
                  rows={2}
                  maxLength={280}
                  value={giftMessage}
                  onChange={(e) => setGiftMessage(e.target.value)}
                  placeholder="Add a warm personal message for the linen card..."
                  className={INPUT_CLASS}
                />
              </div>

              <div className={allItemsAreGiftKits ? "sm:col-span-12" : "sm:col-span-6 flex items-end"}>
                {allItemsAreGiftKits ? (
                  <p className="flex w-full items-center gap-2 rounded-lg border border-[#243B31]/20 bg-[#243B31]/[0.05] px-3 py-2.5 text-xs font-medium text-[#243B31]">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    Signature rigid gift box presentation included free with curated kits.
                  </p>
                ) : (
                  <label
                    className={`flex w-full items-start gap-2.5 rounded-lg border p-3 cursor-pointer transition-all ${
                      giftWrap
                        ? "border-[#243B31] bg-[#243B31]/[0.06] ring-1 ring-[#243B31]"
                        : "border-[#D5CCC0] bg-[#FCFBF8] hover:border-[#9A7B4F]"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={giftWrap}
                      onChange={(e) => setGiftWrap(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[#243B31]"
                    />
                    <div className="text-xs leading-snug">
                      <span className="inline-flex items-center gap-1 font-semibold text-[#1C1B19]">
                        <Sparkles className="h-3 w-3 text-[#9A7B4F]" />
                        Signature Gift Box (+{formatInrFromPaise(config.giftWrapPaise)})
                      </span>
                      <p className="mt-0.5 text-[11px] text-[#59554E]">
                        Rigid linen keepsake box with cotton ribbon &amp; wax seal.
                      </p>
                    </div>
                  </label>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Right: Elevated Order Summary & Payment Actions */}
        <aside className="lg:col-span-5">
          <div className="lg:sticky lg:top-24 overflow-hidden rounded-xl border border-[#D4CBBF] bg-[#FFFFFF] shadow-[0_12px_32px_-12px_rgba(28,27,25,0.12)]">
            {/* Accent Summary Header */}
            <div className="flex items-center justify-between bg-[#243B31] px-5 py-3.5 text-[#FAF8F4]">
              <h2 className="font-editorial text-xl font-semibold tracking-wide">
                Order Summary
              </h2>
              <span className="rounded-full bg-[#FAF8F4]/15 px-2.5 py-0.5 text-xs font-medium tabular-nums">
                {totalQuantity} {totalQuantity === 1 ? "item" : "items"}
              </span>
            </div>

            <div className="p-5">
              {/* Items with quantity stepper & remove controls */}
              <ul className="divide-y divide-[#EFEAE0] max-h-56 overflow-y-auto pr-1">
                {items.map((item) => (
                  <li key={item.sku} className="flex items-start gap-3 py-3 first:pt-0">
                    <Link
                      href={`/products/${item.productSlug}`}
                      className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-[#E2DBD0] bg-[#FFFFFF]"
                    >
                      {item.image && (
                        <Image
                          src={item.image}
                          alt={item.productName}
                          fill
                          sizes="56px"
                          className="object-contain p-0.5"
                        />
                      )}
                    </Link>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/products/${item.productSlug}`}
                          className="line-clamp-1 text-sm font-semibold text-[#1C1B19] hover:text-[#243B31]"
                        >
                          {item.productName}
                        </Link>
                        <p className="text-sm font-semibold tabular-nums text-[#1C1B19] whitespace-nowrap">
                          {formatInrFromPaise(item.unitPricePaise * item.quantity)}
                        </p>
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#6B655D] truncate">
                        {item.variantLabel}
                      </p>

                      {/* Quantity Manager + Remove */}
                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-md border border-[#D5CCC0] bg-[#FAF8F4]">
                          <button
                            type="button"
                            aria-label={`Decrease quantity for ${item.productName}`}
                            onClick={() => {
                              setErrorMessage(null);
                              updateQuantity(item.sku, item.quantity - 1);
                            }}
                            disabled={isBusy}
                            className="px-2 py-1 text-[#59554E] hover:text-[#1C1B19] disabled:opacity-40"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-6 text-center text-xs font-semibold tabular-nums text-[#1C1B19]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity for ${item.productName}`}
                            onClick={() => {
                              setErrorMessage(null);
                              updateQuantity(item.sku, item.quantity + 1);
                            }}
                            disabled={isBusy || item.quantity >= 25}
                            className="px-2 py-1 text-[#59554E] hover:text-[#1C1B19] disabled:opacity-40"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setErrorMessage(null);
                            removeItem(item.sku);
                          }}
                          disabled={isBusy}
                          aria-label={`Remove ${item.productName}`}
                          className="inline-flex items-center gap-1 rounded px-1.5 py-1 text-[11px] font-medium text-[#787268] hover:bg-[#FDF6F6] hover:text-[#8B2E2E] transition-colors disabled:opacity-40"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Totals Breakdown (No Tax Treatment row; Highlighted Free Shipping) */}
              <dl className="mt-4 space-y-2.5 border-t border-[#E2DBD0] pt-3.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[#59554E]">Subtotal</dt>
                  <dd className="font-medium tabular-nums text-[#1C1B19]">
                    {formatInrFromPaise(subtotalPaise)}
                  </dd>
                </div>

                <div className="flex items-center justify-between rounded-lg border border-[#243B31]/20 bg-[#243B31]/[0.07] px-3 py-2">
                  <dt className="flex items-center gap-1.5 text-xs font-semibold text-[#1D3229]">
                    <Truck className="h-3.5 w-3.5 text-[#243B31]" />
                    <span>Insured Pan-India Shipping</span>
                  </dt>
                  <dd className="inline-flex items-center gap-1.5">
                    <span className="rounded-full bg-[#243B31] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FAF8F4]">
                      Free
                    </span>
                  </dd>
                </div>

                {giftWrapPaise > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-[#59554E]">Signature Gift Box</dt>
                    <dd className="font-medium tabular-nums text-[#1C1B19]">
                      {formatInrFromPaise(giftWrapPaise)}
                    </dd>
                  </div>
                )}

                <div className="flex items-baseline justify-between border-t border-[#D5CCC0] pt-3">
                  <dt className="text-base font-semibold text-[#1C1B19]">Total Payable</dt>
                  <dd className="text-xl font-bold tabular-nums text-[#1C1B19]">
                    {formatInrFromPaise(grandTotalPaise)}
                  </dd>
                </div>
              </dl>

              {/* Compact, pre-checked T&C agreement */}
              <label className="mt-4 flex items-center gap-2 cursor-pointer text-[11px] leading-tight text-[#59554E]">
                <input
                  type="checkbox"
                  checked={acceptedPolicies}
                  onChange={(e) => setAcceptedPolicies(e.target.checked)}
                  className="h-3.5 w-3.5 shrink-0 rounded accent-[#243B31]"
                />
                <span>
                  I agree to{" "}
                  <Link href="/policies/terms" className="text-[#1C1B19] underline hover:text-[#243B31]">
                    Terms
                  </Link>
                  ,{" "}
                  <Link href="/policies/returns" className="text-[#1C1B19] underline hover:text-[#243B31]">
                    Returns
                  </Link>{" "}
                  &amp;{" "}
                  <Link href="/policies/privacy" className="text-[#1C1B19] underline hover:text-[#243B31]">
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>

              {/* Payment Action Buttons: Cashfree, Razorpay & COD */}
              <div className="mt-3.5 space-y-2.5">
                {config.cashfreeEnabled && (
                  <button
                    type="button"
                    onClick={() => void submitCheckout("cashfree")}
                    disabled={isBusy || uiState === "pending_verification"}
                    className="flex w-full flex-col items-center justify-center rounded-lg bg-[#243B31] px-5 py-3.5 text-[#FAF8F4] shadow-sm hover:bg-[#1A2C24] disabled:cursor-not-allowed disabled:opacity-55 transition-colors"
                  >
                    <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em]">
                      <CreditCard className="h-4 w-4" />
                      {getGatewayBusyLabel("cashfree")}
                    </span>
                    <span className="mt-0.5 text-[10px] font-normal tracking-wide text-[#FAF8F4]/80">
                      UPI (GPay, PhonePe) · Cards · NetBanking · Cashfree
                    </span>
                  </button>
                )}

                {config.razorpayEnabled && (
                  <button
                    type="button"
                    onClick={() => void submitCheckout("razorpay")}
                    disabled={isBusy || uiState === "pending_verification"}
                    className="flex w-full flex-col items-center justify-center rounded-lg bg-[#0D2342] px-5 py-3.5 text-[#FAF8F4] shadow-sm hover:bg-[#08172D] disabled:cursor-not-allowed disabled:opacity-55 transition-colors"
                  >
                    <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em]">
                      <CreditCard className="h-4 w-4" />
                      {getGatewayBusyLabel("razorpay")}
                    </span>
                    <span className="mt-0.5 text-[10px] font-normal tracking-wide text-[#FAF8F4]/80">
                      UPI · Cards · Wallets · NetBanking · Razorpay
                    </span>
                  </button>
                )}

                {config.codEnabled && (
                  <button
                    type="button"
                    onClick={() => void submitCheckout("cod")}
                    disabled={isBusy || uiState === "pending_verification"}
                    className="flex w-full flex-col items-center justify-center rounded-lg border border-[#243B31]/35 bg-[#F6F2E9] px-5 py-3 text-[#1C1B19] hover:border-[#243B31] hover:bg-[#EDE6D8] disabled:cursor-not-allowed disabled:opacity-55 transition-colors"
                  >
                    <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#243B31]">
                      <Banknote className="h-4 w-4" />
                      {codButtonLabel}
                    </span>
                    <span className="mt-0.5 text-[10px] text-[#59554E]">
                      Pay via cash or UPI at your doorstep
                    </span>
                  </button>
                )}
              </div>

              <div className="mt-3.5 flex items-center justify-center gap-1.5 text-[11px] text-[#6B655D]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#243B31]" />
                <span>100% Genuine Products · Instant Order Confirmation</span>
              </div>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}
