import { beforeEach, describe, expect, it, vi } from "vitest";

const cookieJar = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => {
      const value = cookieJar.get(name);
      return value ? { name, value } : undefined;
    },
    set: (name: string, value: string) => {
      cookieJar.set(name, value);
    },
    delete: (name: string) => {
      cookieJar.delete(name);
    },
  }),
}));

import { POST as sendOtpRoute } from "@/app/api/auth/send-otp/route";
import { POST as signupRoute } from "@/app/api/auth/signup/route";
import { POST as loginRoute } from "@/app/api/auth/login/route";
import { POST as logoutRoute } from "@/app/api/auth/logout/route";
import { GET as meGetRoute, PATCH as mePatchRoute } from "@/app/api/auth/me/route";
import { POST as createOrderRoute } from "@/app/api/orders/route";
import { POST as cancelOrderRoute } from "@/app/api/orders/cancel/route";
import { POST as onlineCreateRoute } from "@/app/api/payments/online/create/route";
import { POST as sandboxCompleteRoute } from "@/app/api/payments/sandbox/complete/route";
import {
  getStoreRepository,
  resetLocalSandboxState,
  setLocalSandboxSkuStock,
} from "@/lib/database";
import { getExpectedDeliveryRange } from "@/lib/utilities/delivery";

describe("Email + OTP + Password auth, profile history, delivery window, and cancellation", () => {
  beforeEach(() => {
    cookieJar.clear();
    resetLocalSandboxState();
    process.env.PAYMENT_ENV = "sandbox";
    process.env.ONLINE_PAYMENT_GATEWAY = "razorpay";
    process.env.COD_ENABLED = "true";
    delete process.env.BREVO_API_KEY;
    delete process.env.RAZORPAY_KEY_ID;
    delete process.env.RAZORPAY_KEY_SECRET;
    delete process.env.CASHFREE_APP_ID;
    delete process.env.CASHFREE_SECRET_KEY;
  });

  it("registers user via email + OTP + password, authenticates login, updates profile, and lists order history", async () => {
    // 1. Request OTP
    const otpRes = await sendOtpRoute(
      new Request("http://localhost:3000/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.1.0.1" },
        body: JSON.stringify({
          email: "ananya@example.in",
          fullName: "Ananya Verma",
        }),
      })
    );
    const otpJson = (await otpRes.json()) as {
      ok: boolean;
      devOtpPreview?: string;
    };
    expect(otpRes.status).toBe(200);
    expect(otpJson.ok).toBe(true);
    expect(otpJson.devOtpPreview).toMatch(/^\d{6}$/);

    // 2. Reject wrong OTP
    const badSignup = await signupRoute(
      new Request("http://localhost:3000/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.1.0.1" },
        body: JSON.stringify({
          fullName: "Ananya Verma",
          email: "ananya@example.in",
          otp: "000000",
          password: "StrongPassword!123",
        }),
      })
    );
    expect(badSignup.status).toBe(400);

    // 3. Complete signup with valid OTP + password
    const okSignup = await signupRoute(
      new Request("http://localhost:3000/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.1.0.1" },
        body: JSON.stringify({
          fullName: "Ananya Verma",
          email: "ananya@example.in",
          otp: otpJson.devOtpPreview,
          password: "StrongPassword!123",
          phone: "9876543210",
        }),
      })
    );
    const signupJson = (await okSignup.json()) as {
      ok: boolean;
      user: { id: string; email: string; fullName: string };
    };
    expect(okSignup.status).toBe(201);
    expect(signupJson.user.email).toBe("ananya@example.in");
    expect(cookieJar.has("tge_user_session")).toBe(true);

    // 4. Logout clears session
    await logoutRoute();
    expect(cookieJar.has("tge_user_session")).toBe(false);

    // 5. Reject wrong password on login
    const badLogin = await loginRoute(
      new Request("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.1.0.2" },
        body: JSON.stringify({
          email: "ananya@example.in",
          password: "WrongPassword",
        }),
      })
    );
    expect(badLogin.status).toBe(401);

    // 6. Login with email + password succeeds and sets session cookie
    const okLogin = await loginRoute(
      new Request("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.1.0.2" },
        body: JSON.stringify({
          email: "ananya@example.in",
          password: "StrongPassword!123",
        }),
      })
    );
    expect(okLogin.status).toBe(200);
    expect(cookieJar.has("tge_user_session")).toBe(true);

    // 7. Profile GET and PATCH
    const meGet = await meGetRoute();
    const meJson = (await meGet.json()) as { ok: boolean; user: { email: string } };
    expect(meJson.user.email).toBe("ananya@example.in");

    const patchRes = await mePatchRoute(
      new Request("http://localhost:3000/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: "Ananya V. Sharma",
          phone: "9876543211",
          defaultAddress: {
            fullName: "Ananya V. Sharma",
            line1: "22 Lavelle Road",
            line2: "",
            locality: "Shanthala Nagar",
            city: "Bengaluru",
            state: "Karnataka",
            pinCode: "560001",
            landmark: "",
          },
        }),
      })
    );
    const patchJson = (await patchRes.json()) as {
      ok: boolean;
      user: { fullName: string; defaultAddress: { city: string } | null };
    };
    expect(patchRes.status).toBe(200);
    expect(patchJson.user.fullName).toBe("Ananya V. Sharma");
    expect(patchJson.user.defaultAddress?.city).toBe("Bengaluru");

    // 8. Placing an order attaches userId and appears in order history
    const orderRes = await createOrderRoute(
      new Request("http://localhost:3000/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.1.0.3" },
        body: JSON.stringify({
          idempotencyKey: "idem_auth_user_01",
          customer: {
            fullName: "Ananya V. Sharma",
            email: "ananya@example.in",
            phone: "9876543211",
          },
          shippingAddress: {
            fullName: "Ananya V. Sharma",
            line1: "22 Lavelle Road",
            line2: "",
            locality: "Shanthala Nagar",
            city: "Bengaluru",
            state: "Karnataka",
            pinCode: "560001",
            landmark: "",
          },
          billingSameAsShipping: true,
          giftMessage: "",
          giftWrap: false,
          paymentMethod: "cod",
          acceptedPolicies: true,
          items: [
            {
              productId: "prod_watch_titan_nt1802nl02",
              sku: "TITAN-NT1802NL02",
              quantity: 1,
            },
          ],
        }),
      })
    );
    expect(orderRes.status).toBe(201);

    const repo = getStoreRepository();
    const userOrders = await repo.getOrdersForUser(signupJson.user.id, "ananya@example.in");
    expect(userOrders.length).toBe(1);
    expect(userOrders[0].userId).toBe(signupJson.user.id);
  });

  it("cancels a paid online order, restores stock, does NOT trigger automatic gateway refund, and enforces authorization", async () => {
    setLocalSandboxSkuStock("TITAN-NT1802NL02", 6);

    const orderRes = await createOrderRoute(
      new Request("http://localhost:3000/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.1.0.4" },
        body: JSON.stringify({
          idempotencyKey: "idem_cancel_paid_01",
          customer: {
            fullName: "Kabir Rao",
            email: "kabir@example.in",
            phone: "9811112222",
          },
          shippingAddress: {
            fullName: "Kabir Rao",
            line1: "10 Golf Links",
            line2: "",
            locality: "Lodhi Road",
            city: "Delhi",
            state: "Delhi",
            pinCode: "110003",
            landmark: "",
          },
          billingSameAsShipping: true,
          giftMessage: "",
          giftWrap: false,
          paymentMethod: "online",
          acceptedPolicies: true,
          items: [
            {
              productId: "prod_watch_titan_nt1802nl02",
              sku: "TITAN-NT1802NL02",
              quantity: 2,
            },
          ],
        }),
      })
    );
    const { order, trackingToken } = await orderRes.json();

    const payRes = await onlineCreateRoute(
      new Request("http://localhost:3000/api/payments/online/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderRef: order.orderRef,
          trackingToken,
          idempotencyKey: "pay_cancel_test_01",
        }),
      })
    );
    const payJson = await payRes.json();

    await sandboxCompleteRoute(
      new Request("http://localhost:3000/api/payments/sandbox/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderRef: order.orderRef,
          trackingToken,
          provider: payJson.session.provider,
          providerOrderId: payJson.session.providerOrderId,
          outcome: "paid",
        }),
      })
    );

    const repo = getStoreRepository();
    let inv = await repo.getInventorySnapshot(["TITAN-NT1802NL02"]);
    expect(inv["TITAN-NT1802NL02"].stockQuantity).toBe(4);
    expect(inv["TITAN-NT1802NL02"].unitsSold).toBe(2);

    // Reject unauthorized cancellation
    const badCancel = await cancelOrderRoute(
      new Request("http://localhost:3000/api/orders/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.1.0.5" },
        body: JSON.stringify({
          orderRef: order.orderRef,
          trackingToken: "invalid_token_12345",
        }),
      })
    );
    expect(badCancel.status).toBe(403);

    // Cancel paid order cleanly — keeps paymentStatus="paid" (manual refund, no direct gateway refund)
    const cancelRes = await cancelOrderRoute(
      new Request("http://localhost:3000/api/orders/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.1.0.5" },
        body: JSON.stringify({
          orderRef: order.orderRef,
          trackingToken,
          reason: "Changed delivery timing",
        }),
      })
    );
    const cancelJson = await cancelRes.json();
    expect(cancelRes.status).toBe(200);
    expect(cancelJson.newlyCancelled).toBe(true);
    expect(cancelJson.requiresManualRefund).toBe(true);
    expect(cancelJson.order.orderStatus).toBe("cancelled");
    expect(cancelJson.order.paymentStatus).toBe("paid");
    expect(cancelJson.order.canCancel).toBe(false);

    // Stock restored
    inv = await repo.getInventorySnapshot(["TITAN-NT1802NL02"]);
    expect(inv["TITAN-NT1802NL02"].stockQuantity).toBe(6);
    expect(inv["TITAN-NT1802NL02"].unitsSold).toBe(0);
  });

  it("computes a 5-6 day expected delivery range", () => {
    const range = getExpectedDeliveryRange("2026-11-27T10:00:00.000Z");
    expect(range.label).toContain("5–6 days");
    expect(range.earliestDate).toContain("Dec");
    expect(range.latestDate).toContain("Dec");
  });
});
