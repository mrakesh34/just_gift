import { NextResponse } from "next/server";
import { z } from "zod";
import { getStoreRepository } from "@/lib/database";
import { toSanitizedPublicOrder } from "@/lib/orders";
import { verifyOrderAccessToken } from "@/lib/orders/tokens";
import {
  getPaymentAdapter,
  PaymentWorkflowError,
  reconcileOrderPaymentState,
} from "@/lib/payments/reconcile";

const verifySchema = z.object({
  orderRef: z.string().trim().min(6),
  trackingToken: z.string().trim().min(10),
  providerOrderId: z.string().trim().min(4),
});

export async function POST(request: Request) {
  try {
    const parsed = verifySchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Invalid Cashfree verification payload." },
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
      return NextResponse.json({ ok: false, error: "Unauthorized order access." }, { status: 403 });
    }

    const paymentRow = order.payments.find(
      (p) =>
        p.provider === "cashfree" && p.providerOrderId === parsed.data.providerOrderId
    );
    if (!paymentRow) {
      return NextResponse.json(
        { ok: false, error: "Cashfree payment session does not belong to this order." },
        { status: 404 }
      );
    }

    if (order.paymentStatus === "paid") {
      return NextResponse.json({
        ok: true,
        status: "paid",
        order: toSanitizedPublicOrder(order),
      });
    }

    const adapter = getPaymentAdapter("cashfree");
    const verified = await adapter.verifyPayment({
      providerOrderId: parsed.data.providerOrderId,
    });

    const reconciled = await reconcileOrderPaymentState({
      order,
      provider: "cashfree",
      providerOrderId: verified.providerOrderId,
      providerPaymentId: verified.providerPaymentId,
      state: verified.state,
      amountPaise: verified.amountPaise,
      currency: verified.currency,
      rawStatus: verified.rawStatus,
      failureReason: verified.failureReason,
    });

    return NextResponse.json({
      ok: true,
      status: reconciled.status,
      order: toSanitizedPublicOrder(reconciled.order),
    });
  } catch (err) {
    if (err instanceof PaymentWorkflowError) {
      return NextResponse.json(
        { ok: false, code: err.code, error: err.message },
        { status: err.statusCode }
      );
    }
    console.error("[Cashfree Verify] Error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to verify Cashfree payment status." },
      { status: 500 }
    );
  }
}
