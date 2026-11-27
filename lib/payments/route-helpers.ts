import { NextResponse } from "next/server";
import { z } from "zod";
import { getStoreRepository, type PaymentProvider } from "@/lib/database";
import { verifyOrderAccessToken } from "@/lib/orders/tokens";
import {
  getPaymentAdapter,
  initiateGatewayPayment,
  PaymentWorkflowError,
  reconcileOrderPaymentState,
} from "@/lib/payments/reconcile";
import { checkRateLimit, getClientIp } from "@/lib/utilities/rate-limit";

const createPaymentSchema = z.object({
  orderRef: z.string().trim().min(6),
  trackingToken: z.string().trim().min(10),
  idempotencyKey: z.string().trim().min(8).max(120),
});

export async function handleGatewayCreateOrderRequest(
  request: Request,
  provider: PaymentProvider
) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`${provider}-create:${ip}`, 15, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many payment attempts. Please wait a minute." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  try {
    const parsed = createPaymentSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Invalid payment initiation payload." },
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

    if (order.preferredGateway !== provider) {
      return NextResponse.json(
        {
          ok: false,
          error:
            order.preferredGateway === "cod"
              ? "Cash on Delivery orders do not require online payment."
              : "Order is configured for a different online payment session.",
        },
        { status: 409 }
      );
    }

    const session = await initiateGatewayPayment({
      order,
      provider,
      trackingToken: parsed.data.trackingToken,
      idempotencyKey: parsed.data.idempotencyKey,
    });

    return NextResponse.json({ ok: true, session });
  } catch (err) {
    if (err instanceof PaymentWorkflowError) {
      return NextResponse.json(
        { ok: false, code: err.code, error: err.message },
        { status: err.statusCode }
      );
    }
    console.error(`[${provider} Create] Error:`, err);
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : `Failed to initiate ${provider} payment.`,
      },
      { status: 500 }
    );
  }
}

export async function handleProviderWebhookRequest(
  request: Request,
  provider: PaymentProvider
) {
  try {
    // Capture exact unmodified raw body string before parsing
    const rawBody = await request.text();
    const adapter = getPaymentAdapter(provider);
    const verified = await adapter.verifyWebhook({
      rawBody,
      headers: request.headers,
    });

    if (!verified.valid) {
      console.warn(`[${provider} Webhook] Signature verification failed:`, verified.error);
      return NextResponse.json(
        { ok: false, error: verified.error ?? "Invalid signature" },
        { status: 400 }
      );
    }

    const repo = getStoreRepository();
    const recorded = await repo.recordWebhookEvent({
      provider,
      providerEventId: verified.providerEventId,
      eventType: verified.eventType,
      providerOrderId: verified.providerOrderId,
      payloadSummary: {
        eventType: verified.eventType,
        providerOrderId: verified.providerOrderId,
        rawStatus: verified.rawStatus,
        amountPaise: verified.amountPaise,
        currency: verified.currency,
      },
    });

    if (recorded.isDuplicate) {
      return NextResponse.json({ ok: true, duplicate: true });
    }

    if (!verified.providerOrderId || verified.state === "ignore") {
      await repo.updateWebhookEventStatus(
        provider,
        verified.providerEventId,
        "ignored",
        "Event type does not require order state update."
      );
      return NextResponse.json({ ok: true, ignored: true });
    }

    const lookup = await repo.getOrderByProviderOrderId(
      provider,
      verified.providerOrderId
    );
    if (!lookup) {
      await repo.updateWebhookEventStatus(
        provider,
        verified.providerEventId,
        "ignored",
        "Matching order not found."
      );
      return NextResponse.json({ ok: true, ignored: true });
    }

    try {
      await reconcileOrderPaymentState({
        order: lookup.order,
        provider,
        providerOrderId: verified.providerOrderId,
        providerPaymentId: verified.providerPaymentId,
        state: verified.state,
        amountPaise: verified.amountPaise,
        currency: verified.currency,
        rawStatus: verified.rawStatus,
        failureReason: verified.failureReason,
      });

      await repo.updateWebhookEventStatus(
        provider,
        verified.providerEventId,
        "processed"
      );
      return NextResponse.json({ ok: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Reconciliation error";
      await repo.updateWebhookEventStatus(
        provider,
        verified.providerEventId,
        "failed",
        msg
      );
      if (err instanceof PaymentWorkflowError) {
        return NextResponse.json({ ok: false, error: err.message }, { status: 422 });
      }
      throw err;
    }
  } catch (err) {
    console.error(`[${provider} Webhook] Processing error:`, err);
    return NextResponse.json(
      { ok: false, error: "Webhook processing failure." },
      { status: 500 }
    );
  }
}
