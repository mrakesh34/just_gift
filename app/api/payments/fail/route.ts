import { NextResponse } from "next/server";
import { z } from "zod";
import { getCashfreeServerConfig, getRazorpayServerConfig } from "@/lib/config/env";
import { getStoreRepository } from "@/lib/database";
import { toSanitizedPublicOrder } from "@/lib/orders";
import { verifyOrderAccessToken } from "@/lib/orders/tokens";
import {
  getPaymentAdapter,
  reconcileOrderPaymentState,
} from "@/lib/payments/reconcile";

const failSchema = z.object({
  orderRef: z.string().trim().min(6),
  trackingToken: z.string().trim().min(10),
  provider: z.enum(["cashfree", "razorpay"]),
  providerOrderId: z.string().trim().min(4),
  status: z.enum(["failed", "cancelled"]).default("failed"),
  reason: z.string().trim().max(300).optional(),
});

export async function POST(request: Request) {
  try {
    const parsed = failSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Invalid payment failure payload." },
        { status: 400 }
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
      return NextResponse.json(
        { ok: false, error: "Unauthorized order access." },
        { status: 403 }
      );
    }

    if (order.paymentStatus === "paid") {
      return NextResponse.json({
        ok: true,
        status: "paid",
        order: toSanitizedPublicOrder(order),
      });
    }

    const paymentRow = order.payments.find(
      (p) =>
        p.provider === parsed.data.provider &&
        p.providerOrderId === parsed.data.providerOrderId
    );
    if (!paymentRow) {
      return NextResponse.json(
        { ok: false, error: "Payment session does not belong to this order." },
        { status: 404 }
      );
    }

    // Double-check gateway status before closing when live/sandbox keys exist
    const isSimulated = paymentRow.providerOrderId.includes("_sim_");
    const isConfigured =
      parsed.data.provider === "cashfree"
        ? getCashfreeServerConfig().isConfigured
        : getRazorpayServerConfig().isConfigured;

    if (!isSimulated && isConfigured) {
      try {
        const adapter = getPaymentAdapter(parsed.data.provider);
        const remote = await adapter.fetchPaymentStatus(paymentRow.providerOrderId);
        if (remote.state === "paid") {
          const confirmed = await reconcileOrderPaymentState({
            order,
            provider: parsed.data.provider,
            providerOrderId: remote.providerOrderId,
            providerPaymentId: remote.providerPaymentId,
            state: "paid",
            amountPaise: remote.amountPaise,
            currency: remote.currency,
            rawStatus: remote.rawStatus,
          });
          return NextResponse.json({
            ok: true,
            status: confirmed.status,
            order: toSanitizedPublicOrder(confirmed.order),
          });
        }
      } catch {
        // Proceed with client-reported failure/cancellation if remote lookup is unavailable
      }
    }

    const reconciled = await reconcileOrderPaymentState({
      order,
      provider: parsed.data.provider,
      providerOrderId: parsed.data.providerOrderId,
      providerPaymentId: null,
      state: parsed.data.status,
      amountPaise: order.grandTotalPaise,
      currency: "INR",
      rawStatus: parsed.data.status.toUpperCase(),
      failureReason:
        parsed.data.reason ??
        (parsed.data.status === "cancelled"
          ? "Payment cancelled before completion."
          : "Payment could not be completed."),
    });

    return NextResponse.json({
      ok: true,
      status: reconciled.status,
      order: toSanitizedPublicOrder(reconciled.order),
    });
  } catch (err) {
    console.error("[Payment Fail API] Error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to record payment outcome." },
      { status: 500 }
    );
  }
}
