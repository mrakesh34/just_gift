"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  LogOut,
  MapPin,
  Package,
  ShieldCheck,
  Truck,
  User as UserIcon,
} from "lucide-react";
import { notifyAuthChanged } from "@/components/auth/AuthClient";
import { CancelOrderButton } from "@/components/orders/CancelOrderButton";
import type { SanitizedUser } from "@/lib/auth/session";
import { INDIAN_STATES_AND_UTS } from "@/lib/config/commerce";
import type { SanitizedPublicOrder } from "@/lib/orders";
import { formatInrFromPaise } from "@/lib/utilities/currency";
import { getExpectedDeliveryRange } from "@/lib/utilities/delivery";

export interface ProfileOrderItem extends SanitizedPublicOrder {
  trackingToken: string;
}

interface ProfileClientProps {
  initialUser: SanitizedUser;
  initialOrders: ProfileOrderItem[];
}

const INPUT_CLASS =
  "mt-1 w-full rounded-lg border border-[#D5CCC0] bg-[#FCFBF8] px-3 py-2 text-sm text-[#1C1B19] focus:border-[#243B31] focus:bg-[#FFFFFF] focus:outline-none";

export function ProfileClient({
  initialUser,
  initialOrders,
}: ProfileClientProps) {
  const router = useRouter();
  const [user, setUser] = useState<SanitizedUser>(initialUser);
  const [orders, setOrders] = useState<ProfileOrderItem[]>(initialOrders);

  // Saved profile & delivery address state
  const [fullName, setFullName] = useState(initialUser.fullName);
  const [phone, setPhone] = useState(initialUser.phone ?? "");
  const [line1, setLine1] = useState(initialUser.defaultAddress?.line1 ?? "");
  const [line2, setLine2] = useState(initialUser.defaultAddress?.line2 ?? "");
  const [locality, setLocality] = useState(initialUser.defaultAddress?.locality ?? "");
  const [city, setCity] = useState(initialUser.defaultAddress?.city ?? "");
  const [state, setState] = useState(initialUser.defaultAddress?.state ?? "Odisha");
  const [pinCode, setPinCode] = useState(initialUser.defaultAddress?.pinCode ?? "");
  const [landmark, setLandmark] = useState(initialUser.defaultAddress?.landmark ?? "");

  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setProfileMsg(null);
    setProfileErr(null);

    const hasAddressInput = Boolean(
      line1.trim() || locality.trim() || city.trim() || pinCode.trim()
    );

    setSavingProfile(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim(),
          defaultAddress: hasAddressInput
            ? {
                fullName: fullName.trim(),
                line1: line1.trim(),
                line2: line2.trim(),
                locality: locality.trim(),
                city: city.trim(),
                state,
                pinCode: pinCode.trim(),
                landmark: landmark.trim(),
              }
            : null,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        user?: SanitizedUser;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.user) {
        setProfileErr(json.error ?? "Unable to save profile updates.");
        setSavingProfile(false);
        return;
      }

      setUser(json.user);
      setProfileMsg("Saved successfully.");
      setSavingProfile(false);
      notifyAuthChanged();
    } catch {
      setProfileErr("Network error updating profile.");
      setSavingProfile(false);
    }
  }

  async function handleLogout() {
    setSigningOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    notifyAuthChanged();
    router.push("/");
    router.refresh();
  }

  return (
    <div className="space-y-6 text-[#1C1B19]">
      {/* Compact Account Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#DED6C8] bg-[#FFFFFF] p-5 shadow-xs">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#243B31] text-[#FAF8F4]">
            <UserIcon className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-editorial text-xl font-semibold text-[#1C1B19]">
              {user.fullName}
            </h2>
            <p className="text-xs text-[#59554E]">
              {user.email} · {orders.length}{" "}
              {orders.length === 1 ? "Order" : "Orders"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={signingOut}
          className="inline-flex items-center gap-2 rounded-lg border border-[#D5CCC0] bg-[#FAF8F4] px-4 py-2 text-xs font-semibold text-[#1C1B19] hover:border-[#1C1B19] hover:bg-[#F3EFE7] disabled:opacity-50 transition-colors"
        >
          <LogOut className="h-3.5 w-3.5" />
          {signingOut ? "Signing Out..." : "Sign Out"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Saved Contact & Delivery Address */}
        <section className="lg:col-span-5 rounded-xl border border-[#DED6C8] bg-[#FFFFFF] p-5 h-fit shadow-xs">
          <div className="flex items-center gap-2 border-b border-[#EFEAE0] pb-3">
            <ShieldCheck className="h-4 w-4 text-[#243B31]" />
            <h3 className="font-editorial text-lg font-semibold text-[#1C1B19]">
              Saved Contact &amp; Address
            </h3>
          </div>

          <form onSubmit={handleSaveProfile} className="mt-4 space-y-3">
            {profileMsg && (
              <div className="flex items-center gap-2 rounded-lg border border-[#243B31]/25 bg-[#243B31]/[0.06] p-2.5 text-xs font-medium text-[#243B31]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{profileMsg}</span>
              </div>
            )}
            {profileErr && (
              <div className="rounded-lg border border-[#8B2E2E]/35 bg-[#FDF6F6] p-2.5 text-xs text-[#8B2E2E]">
                {profileErr}
              </div>
            )}

            <div>
              <label htmlFor="prof-email" className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#59554E]">
                Email
              </label>
              <input
                id="prof-email"
                type="email"
                disabled
                value={user.email}
                className="mt-1 w-full rounded-lg border border-[#E2DBD0] bg-[#F3EFE7] px-3 py-2 text-sm text-[#59554E]"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="prof-name" className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1C1B19]">
                  Full Name *
                </label>
                <input
                  id="prof-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="prof-phone" className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1C1B19]">
                  Mobile (+91)
                </label>
                <input
                  id="prof-phone"
                  type="tel"
                  inputMode="numeric"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876543210"
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className="border-t border-[#EFEAE0] pt-3">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#243B31]">
                <MapPin className="h-3.5 w-3.5" />
                <span>Default Delivery Address</span>
              </div>

              <div className="mt-2.5 space-y-2.5">
                <input
                  type="text"
                  value={line1}
                  onChange={(e) => setLine1(e.target.value)}
                  placeholder="Flat, House / Building & Street"
                  aria-label="Address Line 1"
                  className={INPUT_CLASS}
                />
                <input
                  type="text"
                  value={line2}
                  onChange={(e) => setLine2(e.target.value)}
                  placeholder="Address Line 2 (Optional)"
                  aria-label="Address Line 2"
                  className={INPUT_CLASS}
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                    placeholder="Locality"
                    aria-label="Locality"
                    className={INPUT_CLASS}
                  />
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City"
                    aria-label="City"
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <select
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    aria-label="State"
                    className={INPUT_CLASS}
                  >
                    {INDIAN_STATES_AND_UTS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ""))}
                    placeholder="6-digit PIN"
                    aria-label="PIN Code"
                    className={`${INPUT_CLASS} tabular-nums`}
                  />
                </div>
                <input
                  type="text"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="Landmark (Optional)"
                  aria-label="Landmark"
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="w-full rounded-lg bg-[#243B31] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F4] hover:bg-[#1A2C24] disabled:opacity-50 transition-colors"
            >
              {savingProfile ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </section>

        {/* Right: Focused Minimal Order History */}
        <section className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E2DBD0] pb-3">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-[#243B31]" />
              <h3 className="font-editorial text-lg font-semibold text-[#1C1B19]">
                Your Orders
              </h3>
            </div>
            <Link
              href="/shop"
              className="text-xs font-semibold text-[#243B31] hover:underline"
            >
              Browse Shop
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="rounded-xl border border-[#DED6C8] bg-[#FFFFFF] p-8 text-center">
              <p className="font-editorial text-lg font-semibold text-[#1C1B19]">
                No orders yet
              </p>
              <p className="mt-1 text-sm text-[#59554E]">
                Your upcoming orders will appear here automatically.
              </p>
              <Link
                href="/shop"
                className="mt-5 inline-block rounded-lg bg-[#243B31] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#FAF8F4]"
              >
                Explore Products
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const isCancelled = order.orderStatus === "cancelled";
                const isFailed =
                  !isCancelled &&
                  (order.orderStatus === "failed" || order.paymentStatus === "failed");
                const isPendingPayment =
                  !isCancelled &&
                  !isFailed &&
                  order.orderStatus === "pending_payment";
                const expectedDelivery = getExpectedDeliveryRange(order.createdAt);
                const placedDate = new Intl.DateTimeFormat("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                  timeZone: "Asia/Kolkata",
                }).format(new Date(order.createdAt));

                return (
                  <article
                    key={order.orderRef}
                    className="rounded-xl border border-[#DED6C8] bg-[#FFFFFF] p-5 shadow-xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EFEAE0] pb-3.5">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[#1C1B19]">
                            {order.orderRef}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                              isCancelled || isFailed
                                ? "border border-[#8B2E2E]/35 bg-[#FDF6F6] text-[#8B2E2E]"
                                : isPendingPayment
                                  ? "border border-[#9A7B4F]/40 bg-[#FFFDF8] text-[#9A7B4F]"
                                  : "bg-[#243B31] text-[#FAF8F4]"
                            }`}
                          >
                            {isFailed
                              ? "failed"
                              : order.orderStatus.replace(/_/g, " ")}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#59554E]">
                          {placedDate} ·{" "}
                          {order.paymentMethod === "cod" ? "Cash on Delivery" : "Online"} ·{" "}
                          <span className="font-semibold uppercase text-[#1C1B19]">
                            {order.paymentStatus}
                          </span>
                        </p>
                      </div>

                      <p className="text-base font-bold tabular-nums text-[#1C1B19]">
                        {formatInrFromPaise(order.grandTotalPaise)}
                      </p>
                    </div>

                    {isFailed ? (
                      <div className="mt-3 rounded-lg border border-[#8B2E2E]/25 bg-[#FDF6F6] px-3 py-2 text-xs text-[#8B2E2E]">
                        Payment failed — order was not confirmed.
                      </div>
                    ) : isCancelled ? (
                      <div className="mt-3 rounded-lg border border-[#8B2E2E]/25 bg-[#FDF6F6] px-3 py-2 text-xs text-[#8B2E2E]">
                        Order cancelled.
                        {order.paymentStatus === "paid"
                          ? " Refund will be processed within 5–7 business days."
                          : ""}
                      </div>
                    ) : isPendingPayment ? (
                      <div className="mt-3 rounded-lg border border-[#9A7B4F]/30 bg-[#FFFDF8] px-3 py-2 text-xs text-[#59554E]">
                        Awaiting payment confirmation.
                      </div>
                    ) : (
                      <div className="mt-3 flex items-center gap-2 rounded-lg bg-[#F7F4ED] px-3 py-2 text-xs text-[#1C1B19]">
                        <Truck className="h-3.5 w-3.5 shrink-0 text-[#243B31]" />
                        <span>
                          <strong>Expected Delivery:</strong> {expectedDelivery.label}
                        </span>
                      </div>
                    )}

                    <ul className="mt-3 divide-y divide-[#EFEAE0]">
                      {order.items.map((item) => (
                        <li
                          key={item.sku}
                          className="flex justify-between gap-4 py-2 text-sm"
                        >
                          <div className="min-w-0">
                            <Link
                              href={`/products/${item.productSlug}`}
                              className="line-clamp-1 font-medium text-[#1C1B19] hover:text-[#243B31]"
                            >
                              {item.productName}
                            </Link>
                            <p className="text-xs text-[#59554E]">
                              {item.variantLabel} · Qty {item.quantity}
                            </p>
                          </div>
                          <span className="font-semibold tabular-nums text-[#1C1B19] whitespace-nowrap">
                            {formatInrFromPaise(item.lineTotalPaise)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#EFEAE0] pt-3">
                      <Link
                        href={`/order/${encodeURIComponent(order.orderRef)}?token=${encodeURIComponent(order.trackingToken)}`}
                        className="rounded-lg border border-[#D5CCC0] px-3.5 py-1.5 text-xs font-semibold text-[#1C1B19] hover:border-[#1C1B19] hover:bg-[#F3EFE7] transition-colors"
                      >
                        View Details
                      </Link>

                      {order.canCancel && (
                        <CancelOrderButton
                          compact
                          orderRef={order.orderRef}
                          trackingToken={order.trackingToken}
                          isPaidOnline={order.paymentStatus === "paid"}
                          onCancelled={(updated) => {
                            setOrders((prev) =>
                              prev.map((o) =>
                                o.orderRef === updated.orderRef
                                  ? { ...updated, trackingToken: o.trackingToken }
                                  : o
                              )
                            );
                          }}
                        />
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
