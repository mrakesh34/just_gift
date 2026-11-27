import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { getStoreRepository } from "@/lib/database";
import { sendOrderCancelledEmail } from "@/lib/email/brevo";
import { isOrderCancellable, toSanitizedPublicOrder } from "@/lib/orders";
import { verifyOrderAccessToken } from "@/lib/orders/tokens";
import { checkRateLimit, getClientIp } from "@/lib/utilities/rate-limit";
import { cancelOrderSchema } from "@/lib/validation/auth";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`order-cancel:${ip}`, 12, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please wait a moment." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  try {
    const parsed = cancelOrderSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message ?? "Invalid cancellation request.",
        },
        { status: 400 }
      );
    }

    const repo = getStoreRepository();
    const order = await repo.getOrderByRef(parsed.data.orderRef);
    if (!order) {
      return NextResponse.json({ ok: false, error: "Order not found." }, { status: 404 });
    }

    const sessionUser = await getSessionUser();
    const ownsViaSession = Boolean(
      sessionUser &&
        (order.userId === sessionUser.id ||
          order.customerEmail.toLowerCase() === sessionUser.email.toLowerCase())
    );
    const ownsViaToken = Boolean(
      parsed.data.trackingToken &&
        verifyOrderAccessToken(
          order.orderRef,
          order.customerEmail,
          order.accessTokenHash,
          parsed.data.trackingToken
        )
    );

    if (!ownsViaSession && !ownsViaToken) {
      return NextResponse.json(
        { ok: false, error: "Unauthorized to cancel this order." },
        { status: 403 }
      );
    }

    if (order.orderStatus === "cancelled") {
      return NextResponse.json({
        ok: true,
        newlyCancelled: false,
        requiresManualRefund: order.paymentStatus === "paid",
        order: toSanitizedPublicOrder(order),
      });
    }

    if (!isOrderCancellable(order)) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "This order has already been dispatched or completed and cannot be cancelled online. Please contact support.",
        },
        { status: 409 }
      );
    }

    const { newlyCancelled, order: updatedOrder } = await repo.cancelOrder({
      orderId: order.id,
      reason: parsed.data.reason || "Cancelled by customer",
    });

    const requiresManualRefund = updatedOrder.paymentStatus === "paid";

    if (newlyCancelled) {
      await sendOrderCancelledEmail(updatedOrder, requiresManualRefund);
    }

    return NextResponse.json({
      ok: true,
      newlyCancelled,
      requiresManualRefund,
      order: toSanitizedPublicOrder(updatedOrder),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to cancel order.";
    if (
      message.includes("ORDER_ALREADY_DISPATCHED") ||
      message.includes("ORDER_NOT_CANCELLABLE")
    ) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "This order has already been dispatched or cannot be cancelled online.",
        },
        { status: 409 }
      );
    }
    console.error("[Order Cancel API] Error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to process cancellation right now." },
      { status: 500 }
    );
  }
}
