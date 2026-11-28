import type { OrderRecord, PaymentProvider } from "@/lib/database/types";

export class PaymentWorkflowError extends Error {
  readonly code: string;
  readonly statusCode: number;

  constructor(code: string, message: string, statusCode = 400) {
    super(message);
    this.code = code;
    this.statusCode = statusCode;
  }
}

export type NormalizedGatewayPaymentState =
  | "paid"
  | "pending"
  | "failed"
  | "cancelled"
  | "refunded";

export interface GatewayOrderResult {
  provider: PaymentProvider;
  providerOrderId: string;
  paymentSessionId: string | null;
  amountPaise: number;
  currency: "INR";
  mode: "sandbox" | "production";
  isSimulated: boolean;
  /** Public Key ID safe for client checkout (Razorpay) */
  publicKey?: string;
  /** Redirect URL when using local sandbox simulator */
  simulatorUrl?: string;
  rawStatus?: string | null;
}

export interface GatewayVerificationResult {
  provider: PaymentProvider;
  providerOrderId: string;
  providerPaymentId: string | null;
  state: NormalizedGatewayPaymentState;
  amountPaise: number;
  currency: string;
  rawStatus: string;
  failureReason?: string | null;
}

export interface GatewayWebhookVerificationResult {
  valid: boolean;
  providerEventId: string;
  eventType: string;
  providerOrderId: string | null;
  providerPaymentId: string | null;
  state: NormalizedGatewayPaymentState | "ignore";
  amountPaise: number | null;
  currency: string | null;
  rawStatus: string;
  failureReason?: string | null;
  error?: string;
}

export interface PaymentGatewayAdapter {
  readonly provider: PaymentProvider;
  createGatewayOrder(params: {
    order: OrderRecord;
    trackingToken: string;
    idempotencyKey: string;
  }): Promise<GatewayOrderResult>;

  fetchPaymentStatus(providerOrderId: string): Promise<GatewayVerificationResult>;

  verifyPayment(params: {
    providerOrderId: string;
    providerPaymentId?: string;
    signature?: string;
  }): Promise<GatewayVerificationResult>;

  verifyWebhook(params: {
    rawBody: string;
    headers: Headers;
  }): Promise<GatewayWebhookVerificationResult>;
}
