import { NextResponse } from "next/server";
import { getCashfreeServerConfig, getRazorpayServerConfig } from "@/lib/config/env";
import { getStoreRepository } from "@/lib/database";
import { toSanitizedPublicOrder } from "@/lib/orders";
import { verifyOrderAccessToken } from "@/lib/orders/tokens";
import {
  getPaymentAdapter,
  reconcileOrderPaymentState,
} from "@/lib/payments/reconcile";
import { ensureDynamicRequest } from "@/lib/utilities/next-dynamic";

export async function GET(request: Request) {
  await ensureDynamicRequest();
  try {
    const url = new URL(request.url);
    const orderRef = url.searchParams.get("order_ref")?.trim() ?? "";
    const token = url.searchParams.get("token")?.trim() ?? "";
    const sync = url.searchParams.get("sync") === "1";

    if (!orderRef || !token) {
      return NextResponse.json(
        { ok: false, error: "Missing order_ref or token." },
        { status: 400 }
      );
    }

    const repo = getStoreRepository();
    const order = await repo.getOrderByRef(orderRef);
    if (!order) {
      return NextResponse.json({ ok: false, error: "Order not found." }, { status: 404 });
    }

    const authorized = verifyOrderAccessToken(
      order.orderRef,
      order.customerEmail,
      order.accessTokenHash,
      token
    );
    if (!authorized) {
      return NextResponse.json({ ok: false, error: "Unauthorized order access." }, { status: 403 });
    }

    if (
      sync &&
      (order.paymentStatus === "unpaid" || order.paymentStatus === "pending") &&
      order.payments.length > 0
    ) {
      const latest = order.payments[order.payments.length - 1];
      const isSimulated = latest.providerOrderId.includes("_sim_");
      const isConfigured =
        latest.provider === "cashfree"
          ? getCashfreeServerConfig().isConfigured
          : getRazorpayServerConfig().isConfigured;

      if (!isSimulated && isConfigured) {
        try {
          const adapter = getPaymentAdapter(latest.provider);
          const remote = await adapter.fetchPaymentStatus(latest.providerOrderId);
          const reconciled = await reconcileOrderPaymentState({
            order,
            provider: latest.provider,
            providerOrderId: remote.providerOrderId,
            providerPaymentId: remote.providerPaymentId,
            state: remote.state,
            amountPaise: remote.amountPaise,
            currency: remote.currency,
            rawStatus: remote.rawStatus,
            failureReason: remote.failureReason,
          });
          return NextResponse.json({
            ok: true,
            order: toSanitizedPublicOrder(reconciled.order),
          });
        } catch (syncErr) {
          console.warn("[Payment Status Sync] Gateway poll failed safely:", syncErr);
        }
      }
    }

    return NextResponse.json({
      ok: true,
      order: toSanitizedPublicOrder(order),
    });
  } catch (err) {
    console.error("[Payment Status] Error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to load payment status." },
      { status: 500 }
    );
  }
}
