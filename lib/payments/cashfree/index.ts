import crypto from "node:crypto";
import { getCashfreeServerConfig, getSiteUrl, isSandboxSimulationAllowed } from "@/lib/config/env";
import type { OrderRecord } from "@/lib/database/types";
import type {
  GatewayOrderResult,
  GatewayVerificationResult,
  GatewayWebhookVerificationResult,
  PaymentGatewayAdapter,
} from "@/lib/payments/types";
import { safeTimingEqual } from "@/lib/utilities/crypto";
import { paiseToRupeesNumber } from "@/lib/utilities/currency";

interface CashfreeOrderResponse {
  cf_order_id?: string | number;
  order_id: string;
  order_status: string;
  order_amount: number;
  order_currency: string;
  payment_session_id?: string;
  message?: string;
}

interface CashfreePaymentEntity {
  cf_payment_id?: string | number;
  payment_status?: string;
  payment_amount?: number;
  payment_currency?: string;
  payment_message?: string;
  error_details?: {
    error_description?: string;
  };
}

function rupeesToPaise(amount: number | undefined | null): number {
  if (typeof amount !== "number" || !Number.isFinite(amount)) return 0;
  return Math.round(amount * 100);
}

function mapCashfreeStatus(
  orderStatus: string,
  payments: CashfreePaymentEntity[]
): {
  state: GatewayVerificationResult["state"];
  paymentId: string | null;
  amountPaise: number;
  currency: string;
  rawStatus: string;
  failureReason?: string | null;
} {
  const succeeded = payments.find(
    (p) => p.payment_status?.toUpperCase() === "SUCCESS"
  );
  if (succeeded || orderStatus.toUpperCase() === "PAID") {
    return {
      state: "paid",
      paymentId: succeeded?.cf_payment_id ? String(succeeded.cf_payment_id) : null,
      amountPaise: rupeesToPaise(succeeded?.payment_amount),
      currency: succeeded?.payment_currency ?? "INR",
      rawStatus: succeeded?.payment_status ?? orderStatus,
    };
  }

  const pending = payments.find(
    (p) =>
      p.payment_status?.toUpperCase() === "PENDING" ||
      p.payment_status?.toUpperCase() === "NOT_ATTEMPTED"
  );
  if (pending) {
    return {
      state: "pending",
      paymentId: pending.cf_payment_id ? String(pending.cf_payment_id) : null,
      amountPaise: rupeesToPaise(pending.payment_amount),
      currency: pending.payment_currency ?? "INR",
      rawStatus: pending.payment_status ?? orderStatus,
    };
  }

  const upperOrderStatus = orderStatus.toUpperCase();
  if (upperOrderStatus === "EXPIRED" || upperOrderStatus === "TERMINATED") {
    return {
      state: "cancelled",
      paymentId: payments[0]?.cf_payment_id ? String(payments[0].cf_payment_id) : null,
      amountPaise: rupeesToPaise(payments[0]?.payment_amount),
      currency: payments[0]?.payment_currency ?? "INR",
      rawStatus: upperOrderStatus,
      failureReason: "Payment session expired or terminated.",
    };
  }

  const failed = payments.find(
    (p) =>
      p.payment_status?.toUpperCase() === "FAILED" ||
      p.payment_status?.toUpperCase() === "USER_DROPPED" ||
      p.payment_status?.toUpperCase() === "CANCELLED"
  );

  if (failed) {
    const isDropped =
      failed.payment_status?.toUpperCase() === "USER_DROPPED" ||
      failed.payment_status?.toUpperCase() === "CANCELLED";
    return {
      state: isDropped ? "cancelled" : "failed",
      paymentId: failed.cf_payment_id ? String(failed.cf_payment_id) : null,
      amountPaise: rupeesToPaise(failed.payment_amount),
      currency: failed.payment_currency ?? "INR",
      rawStatus: failed.payment_status ?? orderStatus,
      failureReason:
        failed.error_details?.error_description ||
        failed.payment_message ||
        "Payment did not complete.",
    };
  }

  return {
    state: "pending",
    paymentId: null,
    amountPaise: 0,
    currency: "INR",
    rawStatus: orderStatus,
  };
}

export class CashfreePaymentAdapter implements PaymentGatewayAdapter {
  readonly provider = "cashfree" as const;

  private getHeaders(idempotencyKey?: string) {
    const cfg = getCashfreeServerConfig();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "x-api-version": cfg.apiVersion,
      "x-client-id": cfg.appId,
      "x-client-secret": cfg.secretKey,
    };
    if (idempotencyKey) {
      headers["x-idempotency-key"] = idempotencyKey;
    }
    return { cfg, headers };
  }

  async createGatewayOrder(params: {
    order: OrderRecord;
    trackingToken: string;
    idempotencyKey: string;
  }): Promise<GatewayOrderResult> {
    const cfg = getCashfreeServerConfig();

    if (!cfg.isConfigured) {
      if (!isSandboxSimulationAllowed(cfg.isConfigured)) {
        throw new Error(
          "Cashfree credentials (CASHFREE_APP_ID, CASHFREE_SECRET_KEY) are missing for production."
        );
      }

      const providerOrderId = `cf_sim_${params.order.orderRef}_${Date.now().toString(36)}`;
      const simulatorUrl = `/checkout/sandbox-simulator?provider=cashfree&order_ref=${encodeURIComponent(
        params.order.orderRef
      )}&provider_order_id=${encodeURIComponent(providerOrderId)}&token=${encodeURIComponent(
        params.trackingToken
      )}`;

      return {
        provider: "cashfree",
        providerOrderId,
        paymentSessionId: `sim_session_${providerOrderId}`,
        amountPaise: params.order.grandTotalPaise,
        currency: "INR",
        mode: "sandbox",
        isSimulated: true,
        simulatorUrl,
        rawStatus: "ACTIVE",
      };
    }

    const { headers } = this.getHeaders(params.idempotencyKey);
    const siteUrl = getSiteUrl();
    const providerOrderId = `${params.order.orderRef}_${params.idempotencyKey.slice(0, 8)}`;

    const returnUrl = `${siteUrl}/payment/success?order_ref=${encodeURIComponent(
      params.order.orderRef
    )}&token=${encodeURIComponent(
      params.trackingToken
    )}&provider=cashfree&provider_order_id={order_id}`;

    const notifyUrl = `${siteUrl}/api/webhooks/cashfree`;

    const payload = {
      order_id: providerOrderId,
      order_amount: paiseToRupeesNumber(params.order.grandTotalPaise),
      order_currency: "INR",
      customer_details: {
        customer_id: `cust_${params.order.customerPhone}`,
        customer_name: params.order.customerName,
        customer_email: params.order.customerEmail,
        customer_phone: params.order.customerPhone,
      },
      order_meta: {
        return_url: returnUrl,
        notify_url: notifyUrl.startsWith("https://") ? notifyUrl : undefined,
      },
      order_note: `Krishiv Enterprise order ${params.order.orderRef}`,
    };

    const res = await fetch(`${cfg.baseUrl}/orders`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });

    const data = (await res.json()) as CashfreeOrderResponse;
    if (!res.ok || !data.payment_session_id) {
      throw new Error(
        `Cashfree Create Order error (${res.status}): ${data.message ?? "Unable to create Cashfree payment session."}`
      );
    }

    return {
      provider: "cashfree",
      providerOrderId: data.order_id,
      paymentSessionId: data.payment_session_id,
      amountPaise: rupeesToPaise(data.order_amount),
      currency: "INR",
      mode: cfg.env,
      isSimulated: false,
      rawStatus: data.order_status,
    };
  }

  async fetchPaymentStatus(providerOrderId: string): Promise<GatewayVerificationResult> {
    const cfg = getCashfreeServerConfig();
    if (!cfg.isConfigured) {
      throw new Error(
        "Cashfree credentials are not configured to fetch remote payment status."
      );
    }

    const { headers } = this.getHeaders();
    const [orderRes, paymentsRes] = await Promise.all([
      fetch(`${cfg.baseUrl}/orders/${encodeURIComponent(providerOrderId)}`, {
        method: "GET",
        headers,
      }),
      fetch(`${cfg.baseUrl}/orders/${encodeURIComponent(providerOrderId)}/payments`, {
        method: "GET",
        headers,
      }),
    ]);

    if (!orderRes.ok) {
      throw new Error(`Cashfree order status check failed (${orderRes.status}).`);
    }

    const orderData = (await orderRes.json()) as CashfreeOrderResponse;
    const paymentsData = paymentsRes.ok
      ? ((await paymentsRes.json()) as CashfreePaymentEntity[])
      : [];

    const mapped = mapCashfreeStatus(
      orderData.order_status,
      Array.isArray(paymentsData) ? paymentsData : []
    );

    const resolvedAmountPaise =
      mapped.amountPaise > 0 ? mapped.amountPaise : rupeesToPaise(orderData.order_amount);

    return {
      provider: "cashfree",
      providerOrderId: orderData.order_id,
      providerPaymentId: mapped.paymentId,
      state: mapped.state,
      amountPaise: resolvedAmountPaise,
      currency: mapped.currency || orderData.order_currency || "INR",
      rawStatus: mapped.rawStatus,
      failureReason: mapped.failureReason,
    };
  }

  async verifyPayment(params: {
    providerOrderId: string;
  }): Promise<GatewayVerificationResult> {
    return this.fetchPaymentStatus(params.providerOrderId);
  }

  async verifyWebhook(params: {
    rawBody: string;
    headers: Headers;
  }): Promise<GatewayWebhookVerificationResult> {
    const cfg = getCashfreeServerConfig();
    const secret = cfg.webhookSecret;
    if (!secret) {
      return {
        valid: false,
        providerEventId: "",
        eventType: "",
        providerOrderId: null,
        providerPaymentId: null,
        state: "ignore",
        amountPaise: null,
        currency: null,
        rawStatus: "",
        error: "Cashfree webhook secret is not configured.",
      };
    }

    const signature = params.headers.get("x-webhook-signature")?.trim() || "";
    const timestamp = params.headers.get("x-webhook-timestamp")?.trim() || "";
    if (!signature || !timestamp) {
      return {
        valid: false,
        providerEventId: "",
        eventType: "",
        providerOrderId: null,
        providerPaymentId: null,
        state: "ignore",
        amountPaise: null,
        currency: null,
        rawStatus: "",
        error: "Missing Cashfree webhook signature headers.",
      };
    }

    // Signed payload = timestamp + rawBody, HMAC-SHA256 Base64 encoded using Client/Webhook Secret
    const signedPayload = `${timestamp}${params.rawBody}`;
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(signedPayload, "utf8")
      .digest("base64");

    if (!safeTimingEqual(expectedSignature, signature)) {
      return {
        valid: false,
        providerEventId: "",
        eventType: "",
        providerOrderId: null,
        providerPaymentId: null,
        state: "ignore",
        amountPaise: null,
        currency: null,
        rawStatus: "",
        error: "Invalid Cashfree webhook signature.",
      };
    }

    const parsed = JSON.parse(params.rawBody) as {
      type?: string;
      event_time?: string;
      data?: {
        order?: {
          order_id?: string;
          order_amount?: number;
          order_currency?: string;
        };
        payment?: {
          cf_payment_id?: string | number;
          payment_status?: string;
          payment_amount?: number;
          payment_currency?: string;
          payment_message?: string;
        };
        refund?: {
          cf_refund_id?: string | number;
          refund_status?: string;
          refund_amount?: number;
          refund_currency?: string;
        };
      };
    };

    const eventType = parsed.type ?? "UNKNOWN";
    const providerOrderId = parsed.data?.order?.order_id ?? null;
    const cfPaymentId = parsed.data?.payment?.cf_payment_id
      ? String(parsed.data.payment.cf_payment_id)
      : null;

    const idempotencyHeader = params.headers.get("x-idempotency-key")?.trim();
    const providerEventId =
      idempotencyHeader ||
      crypto
        .createHash("sha256")
        .update(`${eventType}:${providerOrderId ?? ""}:${cfPaymentId ?? ""}:${timestamp}`)
        .digest("hex");

    const amountPaise =
      typeof parsed.data?.payment?.payment_amount === "number"
        ? rupeesToPaise(parsed.data.payment.payment_amount)
        : typeof parsed.data?.order?.order_amount === "number"
          ? rupeesToPaise(parsed.data.order.order_amount)
          : null;

    const currency =
      parsed.data?.payment?.payment_currency ??
      parsed.data?.order?.order_currency ??
      null;

    let state: GatewayWebhookVerificationResult["state"] = "ignore";
    if (eventType === "PAYMENT_SUCCESS_WEBHOOK") {
      state = "paid";
    } else if (eventType === "PAYMENT_FAILED_WEBHOOK") {
      state = "failed";
    } else if (eventType === "PAYMENT_USER_DROPPED_WEBHOOK") {
      state = "cancelled";
    } else if (
      eventType === "REFUND_STATUS_WEBHOOK" &&
      parsed.data?.refund?.refund_status?.toUpperCase() === "SUCCESS"
    ) {
      state = "refunded";
    }

    return {
      valid: true,
      providerEventId,
      eventType,
      providerOrderId,
      providerPaymentId: cfPaymentId,
      state,
      amountPaise,
      currency,
      rawStatus: parsed.data?.payment?.payment_status ?? eventType,
      failureReason: parsed.data?.payment?.payment_message ?? null,
    };
  }
}
