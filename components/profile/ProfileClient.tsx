"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  LogOut,
  MapPin,
  Package,
  PackageSearch,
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

export function ProfileClient({
  initialUser,
  initialOrders,
}: ProfileClientProps) {
  const router = useRouter();
  const [user, setUser] = useState<SanitizedUser>(initialUser);
  const [orders, setOrders] = useState<ProfileOrderItem[]>(initialOrders);

  // Profile form state
  const [fullName, setFullName] = useState(initialUser.fullName);
  const [phone, setPhone] = useState(initialUser.phone ?? "");
  const [line1, setLine1] = useState(initialUser.defaultAddress?.line1 ?? "");
  const [line2, setLine2] = useState(initialUser.defaultAddress?.line2 ?? "");
  const [locality, setLocality] = useState(initialUser.defaultAddress?.locality ?? "");
  const [city, setCity] = useState(initialUser.defaultAddress?.city ?? "");
  const [state, setState] = useState(initialUser.defaultAddress?.state ?? "Maharashtra");
  const [pinCode, setPinCode] = useState(initialUser.defaultAddress?.pinCode ?? "");
  const [landmark, setLandmark] = useState(initialUser.defaultAddress?.landmark ?? "");

  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  // Track Order lookup state inside Profile
  const [trackRef, setTrackRef] = useState("");
  const [trackEmail, setTrackEmail] = useState(initialUser.email);
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackError, setTrackError] = useState<string | null>(null);

  async function handleTrackOrder(e: React.FormEvent) {
    e.preventDefault();
    setTrackError(null);
    const cleanRef = trackRef.trim().toUpperCase();
    const cleanEmail = (trackEmail.trim() || user.email).toLowerCase();
    if (!cleanRef) {
      setTrackError("Enter an order reference number (e.g. TGE-20261127-A1B2C3).");
      return;
    }

    setTrackLoading(true);
    try {
      const res = await fetch(
        `/api/tracking?order_ref=${encodeURIComponent(cleanRef)}&email=${encodeURIComponent(cleanEmail)}`
      );
      const json = (await res.json()) as {
        ok?: boolean;
        trackingToken?: string;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.trackingToken) {
        setTrackError(json.error ?? "No matching order found for those details.");
        setTrackLoading(false);
        return;
      }
      router.push(
        `/order/${encodeURIComponent(cleanRef)}?token=${encodeURIComponent(json.trackingToken)}`
      );
    } catch {
      setTrackError("Unable to check order status right now. Please try again.");
      setTrackLoading(false);
    }
  }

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
      setProfileMsg("Profile details updated.");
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
    <div className="space-y-10 text-[#1C1B19]">
      {/* Account Overview Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-2 border-[#C9BFB0] bg-[#FFFFFF] p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center bg-[#243B31] text-[#FAF8F4]">
            <UserIcon className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A7B4F]">
              Verified Account
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1C1B19]">
              {user.fullName}
            </h2>
            <p className="text-sm text-[#4A4640]">
              {user.email} · {orders.length}{" "}
              {orders.length === 1 ? "Order" : "Orders"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={signingOut}
          className="inline-flex items-center gap-2 border border-[#1C1B19] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#1C1B19] hover:bg-[#F3EFE7] disabled:opacity-50"
        >
          <LogOut className="h-4 w-4" />
          {signingOut ? "Signing Out..." : "Sign Out"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Profile & Saved Address */}
        <section className="lg:col-span-5 border border-[#C9BFB0] bg-[#FFFFFF] p-6 sm:p-8 h-fit">
          <div className="flex items-center gap-2 border-b border-[#E2DBD0] pb-4">
            <ShieldCheck className="h-5 w-5 text-[#243B31]" />
            <h3 className="font-editorial text-2xl font-medium text-[#1C1B19]">
              Profile Details
            </h3>
          </div>

          <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
            {profileMsg && (
              <div className="flex items-center gap-2 border border-[#243B31]/30 bg-[#F3EFE7] p-3 text-sm text-[#243B31]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{profileMsg}</span>
              </div>
            )}
            {profileErr && (
              <div className="border border-[#8B2E2E]/40 bg-[#FDF6F6] p-3 text-sm text-[#8B2E2E]">
                {profileErr}
              </div>
            )}

            <div>
              <label htmlFor="prof-email" className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#4A4640]">
                Verified Email
              </label>
              <input
                id="prof-email"
                type="email"
                disabled
                value={user.email}
                className="mt-1 w-full border border-[#E2DBD0] bg-[#F3EFE7] px-3.5 py-2.5 text-sm text-[#59554E]"
              />
            </div>

            <div>
              <label htmlFor="prof-name" className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#1C1B19]">
                Full Name *
              </label>
              <input
                id="prof-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1 w-full border border-[#C9BFB0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#1C1B19]"
              />
            </div>

            <div>
              <label htmlFor="prof-phone" className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#1C1B19]">
                Indian Mobile (+91)
              </label>
              <input
                id="prof-phone"
                type="tel"
                inputMode="numeric"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
                className="mt-1 w-full border border-[#C9BFB0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#1C1B19]"
              />
            </div>

            <div className="border-t border-[#E2DBD0] pt-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#243B31]">
                <MapPin className="h-4 w-4" />
                <span>Saved Delivery Address (Optional)</span>
              </div>

              <div className="mt-3 space-y-3">
                <input
                  type="text"
                  value={line1}
                  onChange={(e) => setLine1(e.target.value)}
                  placeholder="Flat, House / Building & Street"
                  aria-label="Address Line 1"
                  className="w-full border border-[#C9BFB0] bg-[#FAF8F4] px-3 py-2 text-sm text-[#1C1B19]"
                />
                <input
                  type="text"
                  value={line2}
                  onChange={(e) => setLine2(e.target.value)}
                  placeholder="Address Line 2 (Optional)"
                  aria-label="Address Line 2"
                  className="w-full border border-[#C9BFB0] bg-[#FAF8F4] px-3 py-2 text-sm text-[#1C1B19]"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                    placeholder="Locality"
                    aria-label="Locality"
                    className="w-full border border-[#C9BFB0] bg-[#FAF8F4] px-3 py-2 text-sm text-[#1C1B19]"
                  />
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City"
                    aria-label="City"
                    className="w-full border border-[#C9BFB0] bg-[#FAF8F4] px-3 py-2 text-sm text-[#1C1B19]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    aria-label="State"
                    className="w-full border border-[#C9BFB0] bg-[#FAF8F4] px-3 py-2 text-sm text-[#1C1B19]"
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
                    className="w-full border border-[#C9BFB0] bg-[#FAF8F4] px-3 py-2 text-sm tabular-nums text-[#1C1B19]"
                  />
                </div>
                <input
                  type="text"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="Landmark (Optional)"
                  aria-label="Landmark"
                  className="w-full border border-[#C9BFB0] bg-[#FAF8F4] px-3 py-2 text-sm text-[#1C1B19]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="w-full bg-[#243B31] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F4] hover:bg-[#1A2C24] disabled:opacity-50"
            >
              {savingProfile ? "Saving..." : "Save Profile Details"}
            </button>
          </form>
        </section>

        {/* Right: Track Order & Order History */}
        <section className="lg:col-span-7 space-y-6">
          {/* Embedded Track Order inside Profile */}
          <div className="border-2 border-[#C9BFB0] bg-[#FFFFFF] p-6 shadow-sm">
            <div className="flex items-center gap-2.5 border-b border-[#E2DBD0] pb-3">
              <PackageSearch className="h-5 w-5 text-[#243B31]" />
              <div>
                <h3 className="font-editorial text-xl sm:text-2xl font-medium text-[#1C1B19]">
                  Track an Order
                </h3>
                <p className="text-xs sm:text-sm text-[#4A4640]">
                  Enter your order reference to check live status, expected delivery, or cancel pre-dispatch.
                </p>
              </div>
            </div>

            {trackError && (
              <p className="mt-4 border border-[#8B2E2E]/40 bg-[#FDF6F6] p-3 text-sm text-[#8B2E2E]">
                {trackError}
              </p>
            )}

            <form
              onSubmit={handleTrackOrder}
              className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end"
            >
              <div className="sm:col-span-5">
                <label
                  htmlFor="profile-track-ref"
                  className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#1C1B19]"
                >
                  Order Reference *
                </label>
                <input
                  id="profile-track-ref"
                  type="text"
                  required
                  value={trackRef}
                  onChange={(e) => setTrackRef(e.target.value)}
                  placeholder="e.g. TGE-20261127-A1B2C3"
                  className="mt-1 w-full border border-[#C9BFB0] bg-[#FAF8F4] px-3 py-2.5 font-mono text-sm uppercase text-[#1C1B19]"
                />
              </div>

              <div className="sm:col-span-4">
                <label
                  htmlFor="profile-track-email"
                  className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#1C1B19]"
                >
                  Order Email
                </label>
                <input
                  id="profile-track-email"
                  type="email"
                  value={trackEmail}
                  onChange={(e) => setTrackEmail(e.target.value)}
                  placeholder={user.email}
                  className="mt-1 w-full border border-[#C9BFB0] bg-[#FAF8F4] px-3 py-2.5 text-sm text-[#1C1B19]"
                />
              </div>

              <div className="sm:col-span-3">
                <button
                  type="submit"
                  disabled={trackLoading}
                  className="w-full bg-[#243B31] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#FAF8F4] hover:bg-[#1A2C24] disabled:opacity-50"
                >
                  {trackLoading ? "Checking..." : "Track Order"}
                </button>
              </div>
            </form>
          </div>

          <div className="flex items-center justify-between border-b-2 border-[#C9BFB0] pb-3">
            <div className="flex items-center gap-2.5">
              <Package className="h-5 w-5 text-[#243B31]" />
              <h3 className="font-editorial text-2xl sm:text-3xl font-medium text-[#1C1B19]">
                Order History
              </h3>
            </div>
            <Link
              href="/shop"
              className="text-xs font-semibold uppercase tracking-[0.14em] text-[#243B31] hover:underline"
            >
              Browse Shop
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="border border-[#C9BFB0] bg-[#FFFFFF] p-10 text-center">
              <p className="font-editorial text-2xl text-[#1C1B19]">
                No orders yet
              </p>
              <p className="mt-2 text-sm text-[#4A4640]">
                Orders placed while signed in—or guest orders using {user.email}—will appear here automatically.
              </p>
              <Link
                href="/shop"
                className="mt-6 inline-block bg-[#243B31] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F4]"
              >
                Explore Curated Gifts
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              {orders.map((order) => {
                const isCancelled = order.orderStatus === "cancelled";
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
                    className="border-2 border-[#C9BFB0] bg-[#FFFFFF] p-6 shadow-sm"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2DBD0] pb-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-mono text-sm font-bold text-[#1C1B19]">
                            {order.orderRef}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.1em] ${
                              isCancelled
                                ? "bg-[#FDF6F6] text-[#8B2E2E] border border-[#8B2E2E]/40"
                                : "bg-[#243B31] text-[#FAF8F4]"
                            }`}
                          >
                            {order.orderStatus.replace(/_/g, " ")}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm text-[#4A4640]">
                          Placed on {placedDate} ·{" "}
                          {order.paymentMethod === "cod"
                            ? "Cash on Delivery (COD)"
                            : "Online Payment"}{" "}
                          · Payment:{" "}
                          <span className="font-semibold uppercase text-[#1C1B19]">
                            {order.paymentStatus}
                          </span>
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-xs uppercase tracking-[0.12em] text-[#4A4640]">
                          Order Total
                        </p>
                        <p className="text-xl font-bold tabular-nums text-[#1C1B19]">
                          {formatInrFromPaise(order.grandTotalPaise)}
                        </p>
                      </div>
                    </div>

                    {!isCancelled ? (
                      <div className="mt-4 flex items-center gap-2.5 bg-[#F3EFE7] border border-[#E2DBD0] px-4 py-3 text-sm text-[#1C1B19]">
                        <Truck className="h-4 w-4 shrink-0 text-[#243B31]" />
                        <span>
                          <strong>Expected Delivery:</strong> {expectedDelivery.label}
                        </span>
                      </div>
                    ) : (
                      <div className="mt-4 bg-[#FDF6F6] border border-[#8B2E2E]/30 px-4 py-3 text-sm text-[#8B2E2E]">
                        Order cancelled.
                        {order.paymentStatus === "paid"
                          ? " Refund will be processed manually by our team within 5–7 business days."
                          : ""}
                      </div>
                    )}

                    <ul className="mt-4 divide-y divide-[#E2DBD0]">
                      {order.items.map((item) => (
                        <li
                          key={item.sku}
                          className="flex justify-between gap-4 py-2.5 text-sm sm:text-base"
                        >
                          <div>
                            <Link
                              href={`/products/${item.productSlug}`}
                              className="font-medium text-[#1C1B19] hover:text-[#243B31]"
                            >
                              {item.productName}
                            </Link>
                            <p className="text-xs sm:text-sm text-[#4A4640]">
                              {item.variantLabel} · Qty {item.quantity}
                            </p>
                          </div>
                          <span className="font-semibold tabular-nums text-[#1C1B19]">
                            {formatInrFromPaise(item.lineTotalPaise)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2DBD0] pt-4">
                      <Link
                        href={`/order/${encodeURIComponent(order.orderRef)}?token=${encodeURIComponent(order.trackingToken)}`}
                        className="inline-block border border-[#1C1B19] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#1C1B19] hover:bg-[#F3EFE7]"
                      >
                        View Full Details &amp; Tracking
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
