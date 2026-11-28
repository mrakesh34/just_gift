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
  razorpayOrderId: z.string().trim().min(4),
  razorpayPaymentId: z.string().trim().min(4),
  razorpaySignature: z.string().trim().min(8),
});

export async function POST(request: Request) {
  try {
    const parsed = verifySchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Invalid Razorpay verification payload." },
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
        p.provider === "razorpay" &&
        p.providerOrderId === parsed.data.razorpayOrderId
    );
    if (!paymentRow) {
      return NextResponse.json(
        { ok: false, error: "Razorpay order does not belong to this internal order." },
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

    const adapter = getPaymentAdapter("razorpay");
    const verified = await adapter.verifyPayment({
      providerOrderId: parsed.data.razorpayOrderId,
      providerPaymentId: parsed.data.razorpayPaymentId,
      signature: parsed.data.razorpaySignature,
    });

    const reconciled = await reconcileOrderPaymentState({
      order,
      provider: "razorpay",
      providerOrderId: verified.providerOrderId,
      providerPaymentId: verified.providerPaymentId,
      state: verified.state,
      amountPaise: verified.amountPaise,
      currency: verified.currency,
      rawStatus: verified.rawStatus,
      failureReason: verified.failureReason,
    });

    if (verified.rawStatus === "SIGNATURE_MISMATCH") {
      return NextResponse.json(
        {
          ok: false,
          status: "failed",
          code: "SIGNATURE_MISMATCH",
          error:
            verified.failureReason ??
            "Razorpay payment signature verification failed.",
          order: toSanitizedPublicOrder(reconciled.order),
        },
        { status: 400 }
      );
    }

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
    console.error("[Razorpay Verify] Error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to verify Razorpay payment." },
      { status: 500 }
    );
  }
}
