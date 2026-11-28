import crypto from "node:crypto";
import Razorpay from "razorpay";
import { getRazorpayServerConfig, isSandboxSimulationAllowed } from "@/lib/config/env";
import type { OrderRecord } from "@/lib/database/types";
import type {
  GatewayOrderResult,
  GatewayVerificationResult,
  GatewayWebhookVerificationResult,
  PaymentGatewayAdapter,
} from "@/lib/payments/types";
import { PaymentWorkflowError } from "@/lib/payments/types";
import { safeTimingEqual } from "@/lib/utilities/crypto";

export class RazorpayPaymentAdapter implements PaymentGatewayAdapter {
  readonly provider = "razorpay" as const;

  private createClient() {
    const cfg = getRazorpayServerConfig();
    if (!cfg.isConfigured) {
      throw new Error(
        "Razorpay credentials (RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET) are not configured."
      );
    }
    return {
      cfg,
      client: new Razorpay({
        key_id: cfg.keyId,
        key_secret: cfg.keySecret,
      }),
    };
  }

  async createGatewayOrder(params: {
    order: OrderRecord;
    trackingToken: string;
    idempotencyKey: string;
  }): Promise<GatewayOrderResult> {
    const cfg = getRazorpayServerConfig();

    if (!cfg.isConfigured) {
      if (!isSandboxSimulationAllowed(cfg.isConfigured)) {
        throw new Error(
          "Razorpay credentials (RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET) are missing for production."
        );
      }

      const providerOrderId = `order_sim_${params.order.orderRef}_${Date.now().toString(36)}`;
      const simulatorUrl = `/checkout/sandbox-simulator?provider=razorpay&order_ref=${encodeURIComponent(
        params.order.orderRef
      )}&provider_order_id=${encodeURIComponent(providerOrderId)}&token=${encodeURIComponent(
        params.trackingToken
      )}`;

      return {
        provider: "razorpay",
        providerOrderId,
        paymentSessionId: null,
        amountPaise: params.order.grandTotalPaise,
        currency: "INR",
        mode: "sandbox",
        isSimulated: true,
        simulatorUrl,
        rawStatus: "created",
      };
    }

    if (
      !Number.isInteger(params.order.grandTotalPaise) ||
      params.order.grandTotalPaise < 100
    ) {
      throw new PaymentWorkflowError(
        "INVALID_AMOUNT",
        "Minimum Razorpay payment amount is 100 paise (₹1).",
        400
      );
    }

    const { client } = this.createClient();
    try {
      const created = await client.orders.create({
        amount: params.order.grandTotalPaise,
        currency: "INR",
        receipt: params.order.orderRef.slice(0, 40),
        notes: {
          order_ref: params.order.orderRef,
          idempotency_key: params.idempotencyKey,
        },
      });

      return {
        provider: "razorpay",
        providerOrderId: created.id,
        paymentSessionId: null,
        amountPaise: Number(created.amount),
        currency: "INR",
        mode: cfg.env,
        isSimulated: false,
        publicKey: cfg.keyId,
        rawStatus: created.status,
      };
    } catch (err: unknown) {
      const apiErr = err as { statusCode?: number; error?: { description?: string } };
      if (apiErr?.statusCode === 401) {
        throw new PaymentWorkflowError(
          "RAZORPAY_AUTH_FAILED",
          apiErr.error?.description ??
            "Razorpay authentication failed. Verify RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.",
          401
        );
      }
      throw new PaymentWorkflowError(
        "RAZORPAY_CREATE_FAILED",
        apiErr?.error?.description ??
          (err instanceof Error ? err.message : "Failed to create Razorpay order."),
        500
      );
    }
  }

  async fetchPaymentStatus(providerOrderId: string): Promise<GatewayVerificationResult> {
    const { client } = this.createClient();
    const [rzpOrder, rzpPayments] = await Promise.all([
      client.orders.fetch(providerOrderId),
      client.orders.fetchPayments(providerOrderId),
    ]);

    const items = rzpPayments.items ?? [];
    const captured = items.find((p) => p.status === "captured");
    if (captured || rzpOrder.status === "paid") {
      return {
        provider: "razorpay",
        providerOrderId: rzpOrder.id,
        providerPaymentId: captured?.id ?? null,
        state: "paid",
        amountPaise: Number(captured?.amount ?? rzpOrder.amount),
        currency: String(captured?.currency ?? rzpOrder.currency ?? "INR"),
        rawStatus: captured?.status ?? rzpOrder.status,
      };
    }

    const authorizedOrCreated = items.find(
      (p) => p.status === "authorized" || p.status === "created"
    );
    if (authorizedOrCreated) {
      return {
        provider: "razorpay",
        providerOrderId: rzpOrder.id,
        providerPaymentId: authorizedOrCreated.id,
        state: "pending",
        amountPaise: Number(authorizedOrCreated.amount ?? rzpOrder.amount),
        currency: String(authorizedOrCreated.currency ?? rzpOrder.currency ?? "INR"),
        rawStatus: authorizedOrCreated.status,
      };
    }

    const failed = items.find((p) => p.status === "failed");
    if (failed) {
      return {
        provider: "razorpay",
        providerOrderId: rzpOrder.id,
        providerPaymentId: failed.id,
        state: "failed",
        amountPaise: Number(failed.amount ?? rzpOrder.amount),
        currency: String(failed.currency ?? rzpOrder.currency ?? "INR"),
        rawStatus: "failed",
        failureReason: failed.error_description || "Razorpay payment failed.",
      };
    }

    return {
      provider: "razorpay",
      providerOrderId: rzpOrder.id,
      providerPaymentId: null,
      state: "pending",
      amountPaise: Number(rzpOrder.amount),
      currency: String(rzpOrder.currency ?? "INR"),
      rawStatus: rzpOrder.status,
    };
  }

  async verifyPayment(params: {
    providerOrderId: string;
    providerPaymentId?: string;
    signature?: string;
  }): Promise<GatewayVerificationResult> {
    const { cfg, client } = this.createClient();
    if (!params.providerPaymentId || !params.signature) {
      throw new Error("Missing Razorpay payment verification parameters.");
    }

    const signedBody = `${params.providerOrderId}|${params.providerPaymentId}`;
    const expectedSignature = crypto
      .createHmac("sha256", cfg.keySecret)
      .update(signedBody, "utf8")
      .digest("hex");

    if (!safeTimingEqual(expectedSignature, params.signature)) {
      return {
        provider: "razorpay",
        providerOrderId: params.providerOrderId,
        providerPaymentId: params.providerPaymentId,
        state: "failed",
        amountPaise: 0,
        currency: "INR",
        rawStatus: "SIGNATURE_MISMATCH",
        failureReason: "Razorpay checkout signature verification failed.",
      };
    }

    // Independently fetch payment from Razorpay API before confirming capture
    const payment = await client.payments.fetch(params.providerPaymentId);
    if (payment.order_id && payment.order_id !== params.providerOrderId) {
      return {
        provider: "razorpay",
        providerOrderId: params.providerOrderId,
        providerPaymentId: params.providerPaymentId,
        state: "failed",
        amountPaise: Number(payment.amount ?? 0),
        currency: String(payment.currency ?? "INR"),
        rawStatus: "ORDER_ID_MISMATCH",
        failureReason: "Payment does not match expected Razorpay order.",
      };
    }

    if (payment.status === "captured") {
      return {
        provider: "razorpay",
        providerOrderId: params.providerOrderId,
        providerPaymentId: payment.id,
        state: "paid",
        amountPaise: Number(payment.amount),
        currency: String(payment.currency),
        rawStatus: payment.status,
      };
    }

    if (payment.status === "authorized" || payment.status === "created") {
      return {
        provider: "razorpay",
        providerOrderId: params.providerOrderId,
        providerPaymentId: payment.id,
        state: "pending",
        amountPaise: Number(payment.amount),
        currency: String(payment.currency),
        rawStatus: payment.status,
      };
    }

    return {
      provider: "razorpay",
      providerOrderId: params.providerOrderId,
      providerPaymentId: payment.id,
      state: "failed",
      amountPaise: Number(payment.amount ?? 0),
      currency: String(payment.currency ?? "INR"),
      rawStatus: String(payment.status),
      failureReason: payment.error_description || "Payment was not captured.",
    };
  }

  async verifyWebhook(params: {
    rawBody: string;
    headers: Headers;
  }): Promise<GatewayWebhookVerificationResult> {
    const cfg = getRazorpayServerConfig();
    if (!cfg.webhookSecret) {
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
        error: "Razorpay webhook secret is not configured.",
      };
    }

    const signature = params.headers.get("x-razorpay-signature")?.trim() || "";
    if (!signature) {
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
        error: "Missing Razorpay webhook signature header.",
      };
    }

    const expectedSignature = crypto
      .createHmac("sha256", cfg.webhookSecret)
      .update(params.rawBody, "utf8")
      .digest("hex");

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
        error: "Invalid Razorpay webhook signature.",
      };
    }

    const parsed = JSON.parse(params.rawBody) as {
      event?: string;
      created_at?: number;
      payload?: {
        order?: {
          entity?: {
            id?: string;
            amount?: number;
            currency?: string;
            status?: string;
          };
        };
        payment?: {
          entity?: {
            id?: string;
            order_id?: string;
            amount?: number;
            currency?: string;
            status?: string;
            error_description?: string | null;
          };
        };
        refund?: {
          entity?: {
            id?: string;
            payment_id?: string;
            amount?: number;
            currency?: string;
            status?: string;
          };
        };
      };
    };

    const eventType = parsed.event ?? "unknown";
    const paymentEntity = parsed.payload?.payment?.entity;
    const orderEntity = parsed.payload?.order?.entity;
    const refundEntity = parsed.payload?.refund?.entity;

    const providerOrderId = orderEntity?.id ?? paymentEntity?.order_id ?? null;
    const providerPaymentId = paymentEntity?.id ?? refundEntity?.payment_id ?? null;

    const headerEventId = params.headers.get("x-razorpay-event-id")?.trim();
    const providerEventId =
      headerEventId ||
      crypto
        .createHash("sha256")
        .update(
          `${eventType}:${providerOrderId ?? ""}:${providerPaymentId ?? ""}:${parsed.created_at ?? ""}`
        )
        .digest("hex");

    const amountPaise =
      typeof paymentEntity?.amount === "number"
        ? paymentEntity.amount
        : typeof orderEntity?.amount === "number"
          ? orderEntity.amount
          : null;

    const currency = paymentEntity?.currency ?? orderEntity?.currency ?? null;

    let state: GatewayWebhookVerificationResult["state"] = "ignore";
    if (eventType === "order.paid" || eventType === "payment.captured") {
      state = "paid";
    } else if (eventType === "payment.authorized") {
      state = "pending";
    } else if (eventType === "payment.failed") {
      state = "failed";
    } else if (eventType === "refund.processed") {
      state = "refunded";
    }

    return {
      valid: true,
      providerEventId,
      eventType,
      providerOrderId,
      providerPaymentId,
      state,
      amountPaise,
      currency,
      rawStatus: paymentEntity?.status ?? orderEntity?.status ?? eventType,
      failureReason: paymentEntity?.error_description ?? null,
    };
  }
}
