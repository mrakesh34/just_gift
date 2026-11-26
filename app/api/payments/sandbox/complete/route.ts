import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getCashfreeServerConfig,
  getPaymentEnvironment,
  getRazorpayServerConfig,
  isSandboxSimulationAllowed,
} from "@/lib/config/env";
import { getStoreRepository } from "@/lib/database";
import { toSanitizedPublicOrder } from "@/lib/orders";
import { verifyOrderAccessToken } from "@/lib/orders/tokens";
import { reconcileOrderPaymentState } from "@/lib/payments/reconcile";

const sandboxSchema = z.object({
  orderRef: z.string().trim().min(6),
  trackingToken: z.string().trim().min(10),
  provider: z.enum(["cashfree", "razorpay"]),
  providerOrderId: z.string().trim().min(4),
  outcome: z.enum(["paid", "pending", "failed", "cancelled"]),
});

export async function POST(request: Request) {
  // Strictly prohibited in live production mode or when real merchant credentials are configured
  if (getPaymentEnvironment() === "production") {
    return NextResponse.json(
      { ok: false, error: "Sandbox simulation is disabled in production mode." },
      { status: 403 }
    );
  }

  try {
    const parsed = sandboxSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Invalid sandbox completion payload." },
        { status: 400 }
      );
    }

    const providerConfigured =
      parsed.data.provider === "cashfree"
        ? getCashfreeServerConfig().isConfigured
        : getRazorpayServerConfig().isConfigured;

    if (!isSandboxSimulationAllowed(providerConfigured)) {
      return NextResponse.json(
        {
          ok: false,
          error: "Sandbox simulation is disabled when merchant gateway credentials are active.",
        },
        { status: 403 }
      );
    }

    const repo = getStoreRepository();
    const order = await repo.getOrderByRef(parsed.data.orderRef);
    if (!order) {
      return NextResponse.json({ ok: false, error: "Order not found." }, { status: 404 });
    }

    const authorized = verifyOrderAccessToken(
      order.orderRef,
      order.customerEmail,
      order.accessTokenHash,
      parsed.data.trackingToken
    );
    if (!authorized) {
      return NextResponse.json({ ok: false, error: "Unauthorized order access." }, { status: 403 });
    }

    const paymentRow = order.payments.find(
      (p) =>
        p.provider === parsed.data.provider &&
        p.providerOrderId === parsed.data.providerOrderId
    );
    if (!paymentRow || !paymentRow.providerOrderId.includes("_sim_")) {
      return NextResponse.json(
        { ok: false, error: "Simulated payment session not found on order." },
        { status: 404 }
      );
    }

    const simPaymentId = `sim_pay_${parsed.data.provider}_${Date.now().toString(36)}`;
    const reconciled = await reconcileOrderPaymentState({
      order,
      provider: parsed.data.provider,
      providerOrderId: parsed.data.providerOrderId,
      providerPaymentId: simPaymentId,
      state: parsed.data.outcome,
      amountPaise: order.grandTotalPaise,
      currency: "INR",
      rawStatus: `SANDBOX_${parsed.data.outcome.toUpperCase()}`,
      failureReason:
        parsed.data.outcome === "failed"
          ? "Simulated payment decline in sandbox mode."
          : parsed.data.outcome === "cancelled"
            ? "Simulated customer cancellation in sandbox mode."
            : null,
    });

    return NextResponse.json({
      ok: true,
      status: reconciled.status,
      order: toSanitizedPublicOrder(reconciled.order),
    });
  } catch (err) {
    console.error("[Sandbox Payment Complete] Error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to complete sandbox payment." },
      { status: 500 }
    );
  }
}
