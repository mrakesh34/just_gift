import { getPaymentEnvironment, getRazorpayServerConfig } from "@/lib/config/env";
import { getStoreRepository, type OrderRecord, type PaymentProvider } from "@/lib/database";
import { sendPaymentConfirmedEmail } from "@/lib/email/brevo";
import { CashfreePaymentAdapter } from "./cashfree";
import { RazorpayPaymentAdapter } from "./razorpay";
import type {
  GatewayOrderResult,
  NormalizedGatewayPaymentState,
  PaymentGatewayAdapter,
} from "./types";

const adapters: Record<PaymentProvider, PaymentGatewayAdapter> = {
  cashfree: new CashfreePaymentAdapter(),
  razorpay: new RazorpayPaymentAdapter(),
};

export function getPaymentAdapter(provider: PaymentProvider): PaymentGatewayAdapter {
  return adapters[provider];
}

export class PaymentWorkflowError extends Error {
  readonly code: string;
  readonly statusCode: number;

  constructor(code: string, message: string, statusCode = 400) {
    super(message);
    this.code = code;
    this.statusCode = statusCode;
  }
}

/**
 * Initiates or safely reuses a gateway payment session for an existing internal order.
 * Prevents duplicate concurrent payment initiation when an order is already paid or pending verification.
 */
export async function initiateGatewayPayment(params: {
  order: OrderRecord;
  provider: PaymentProvider;
  trackingToken: string;
  idempotencyKey: string;
}): Promise<GatewayOrderResult> {
  const { order, provider, trackingToken, idempotencyKey } = params;

  if (order.preferredGateway === "cod") {
    throw new PaymentWorkflowError(
      "COD_ORDER_NO_ONLINE_PAYMENT",
      "This order was placed as Cash on Delivery and does not require online payment.",
      409
    );
  }

  if (order.paymentStatus === "paid") {
    throw new PaymentWorkflowError(
      "ORDER_ALREADY_PAID",
      "This order has already been paid and confirmed.",
      409
    );
  }

  if (order.paymentStatus === "pending") {
    throw new PaymentWorkflowError(
      "PAYMENT_PENDING_VERIFICATION",
      "A previous payment attempt is currently pending verification. Please check your order status before retrying.",
      409
    );
  }

  if (order.paymentStatus === "failed" || order.paymentStatus === "cancelled") {
    throw new PaymentWorkflowError(
      "ORDER_RESERVATION_RELEASED",
      "The previous payment attempt failed or was cancelled and its stock hold was released. Please confirm your cart to place a fresh order.",
      409
    );
  }

  // Reuse existing unresolved session created with the same idempotencyKey
  const existingByIdem = order.payments.find(
    (p) => p.idempotencyKey === idempotencyKey && p.provider === provider
  );
  if (existingByIdem && existingByIdem.status === "created") {
    const isSimulated = existingByIdem.providerOrderId.includes("_sim_");
    return {
      provider,
      providerOrderId: existingByIdem.providerOrderId,
      paymentSessionId: existingByIdem.paymentSessionId,
      amountPaise: existingByIdem.amountPaise,
      currency: "INR",
      mode: getPaymentEnvironment(),
      isSimulated,
      publicKey:
        !isSimulated && provider === "razorpay"
          ? getRazorpayServerConfig().keyId
          : undefined,
      simulatorUrl: isSimulated
        ? `/checkout/sandbox-simulator?provider=${provider}&order_ref=${encodeURIComponent(
            order.orderRef
          )}&provider_order_id=${encodeURIComponent(
            existingByIdem.providerOrderId
          )}&token=${encodeURIComponent(trackingToken)}`
        : undefined,
      rawStatus: existingByIdem.rawStatus,
    };
  }

  const repo = getStoreRepository();
  const adapter = getPaymentAdapter(provider);

  const created = await adapter.createGatewayOrder({
    order,
    trackingToken,
    idempotencyKey,
  });

  await repo.createOrReusePaymentAttempt({
    orderId: order.id,
    provider,
    providerOrderId: created.providerOrderId,
    paymentSessionId: created.paymentSessionId,
    amountPaise: order.grandTotalPaise,
    idempotencyKey,
    rawStatus: created.rawStatus,
  });

  return created;
}

/**
 * Reconciles a verified gateway payment result against the internal order.
 * Strictly validates currency ("INR") and exact integer paise amount before confirming.
 */
export async function reconcileOrderPaymentState(params: {
  order: OrderRecord;
  provider: PaymentProvider;
  providerOrderId: string;
  providerPaymentId: string | null;
  state: NormalizedGatewayPaymentState;
  amountPaise: number | null;
  currency: string | null;
  rawStatus: string | null;
  failureReason?: string | null;
}): Promise<{
  status: NormalizedGatewayPaymentState;
  order: OrderRecord;
  mismatchReason?: string;
}> {
  const repo = getStoreRepository();
  const { order } = params;

  if (params.state === "paid") {
    if (params.currency && params.currency.toUpperCase() !== "INR") {
      await repo.updatePaymentPending({
        orderId: order.id,
        provider: params.provider,
        providerOrderId: params.providerOrderId,
        providerPaymentId: params.providerPaymentId,
        rawStatus: `CURRENCY_MISMATCH:${params.currency}`,
      });
      throw new PaymentWorkflowError(
        "CURRENCY_MISMATCH",
        `Payment currency ${params.currency} does not match expected INR.`,
        422
      );
    }

    if (
      params.amountPaise === null ||
      params.amountPaise !== order.grandTotalPaise
    ) {
      await repo.updatePaymentPending({
        orderId: order.id,
        provider: params.provider,
        providerOrderId: params.providerOrderId,
        providerPaymentId: params.providerPaymentId,
        rawStatus: `AMOUNT_MISMATCH:${params.amountPaise}`,
      });
      throw new PaymentWorkflowError(
        "AMOUNT_MISMATCH",
        `Verified payment amount (${params.amountPaise}) does not match order total (${order.grandTotalPaise}).`,
        422
      );
    }

    const { order: confirmedOrder } = await repo.confirmOrderPayment({
      orderId: order.id,
      provider: params.provider,
      providerOrderId: params.providerOrderId,
      providerPaymentId: params.providerPaymentId,
      rawStatus: params.rawStatus,
    });

    const claimedEmail = await repo.claimConfirmationEmailSend(confirmedOrder.id);
    if (claimedEmail) {
      await sendPaymentConfirmedEmail(confirmedOrder);
    }

    return { status: "paid", order: confirmedOrder };
  }

  if (params.state === "pending") {
    await repo.updatePaymentPending({
      orderId: order.id,
      provider: params.provider,
      providerOrderId: params.providerOrderId,
      providerPaymentId: params.providerPaymentId,
      rawStatus: params.rawStatus,
    });
    const refreshed = (await repo.getOrderByRef(order.orderRef)) ?? order;
    return { status: "pending", order: refreshed };
  }

  if (params.state === "refunded") {
    await repo.markOrderRefunded({
      orderId: order.id,
      provider: params.provider,
      providerOrderId: params.providerOrderId,
      providerPaymentId: params.providerPaymentId,
      rawStatus: params.rawStatus,
    });
    const refreshed = (await repo.getOrderByRef(order.orderRef)) ?? order;
    return { status: "refunded", order: refreshed };
  }

  const targetStatus = params.state === "cancelled" ? "cancelled" : "failed";
  const updated =
    (await repo.failOrCancelOrderPayment({
      orderId: order.id,
      provider: params.provider,
      providerOrderId: params.providerOrderId,
      targetStatus,
      reason: params.failureReason ?? null,
    })) ?? order;

  return { status: targetStatus, order: updated };
}
