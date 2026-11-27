export type OrderStatus =
  | "pending_payment"
  | "confirmed"
  | "processing"
  | "dispatched"
  | "delivered"
  | "cancelled"
  | "failed"
  | "refunded";

export type PaymentStatus =
  | "unpaid"
  | "pending"
  | "paid"
  | "failed"
  | "cancelled"
  | "refunded";

export type PaymentProvider = "cashfree" | "razorpay";

export type OrderPaymentChannel = PaymentProvider | "cod";

export type PaymentAttemptStatus =
  | "created"
  | "pending"
  | "captured"
  | "failed"
  | "cancelled"
  | "refunded";

export type ShippingStatus =
  | "awaiting_fulfilment"
  | "packed"
  | "dispatched"
  | "in_transit"
  | "out_for_delivery"
  | "delivered";

export interface StoredAddress {
  fullName: string;
  line1: string;
  line2: string;
  locality: string;
  city: string;
  state: string;
  pinCode: string;
  landmark: string;
}

export interface OrderItemRecord {
  id: string;
  orderId: string;
  productId: string;
  productSlug: string;
  productName: string;
  sku: string;
  variantLabel: string;
  quantity: number;
  unitPricePaise: number;
  lineTotalPaise: number;
  imageUrl: string | null;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  provider: PaymentProvider;
  providerOrderId: string;
  providerPaymentId: string | null;
  paymentSessionId: string | null;
  status: PaymentAttemptStatus;
  amountPaise: number;
  currency: "INR";
  idempotencyKey: string;
  rawStatus: string | null;
  failureReason: string | null;
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ShipmentRecord {
  id: string;
  orderId: string;
  carrier: string | null;
  trackingNumber: string | null;
  trackingUrl: string | null;
  shippingStatus: ShippingStatus;
  dispatchedAt: string | null;
  notes: string | null;
  updatedAt: string;
}

export interface UserRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  defaultAddress: StoredAddress | null;
  passwordHash: string;
  emailVerifiedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface EmailOtpRecord {
  id: string;
  email: string;
  purpose: "signup";
  otpHash: string;
  attempts: number;
  expiresAt: string;
  consumedAt: string | null;
  createdAt: string;
}

export interface OrderRecord {
  id: string;
  orderRef: string;
  idempotencyKey: string | null;
  accessTokenHash: string;
  userId?: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: StoredAddress;
  billingAddress: StoredAddress;
  giftMessage: string | null;
  giftWrap: boolean;
  subtotalPaise: number;
  shippingPaise: number;
  giftWrapPaise: number;
  taxPaise: number;
  grandTotalPaise: number;
  currency: "INR";
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  preferredGateway: OrderPaymentChannel;
  confirmationEmailSentAt: string | null;
  cancelledAt?: string | null;
  cancellationReason?: string | null;
  createdAt: string;
  updatedAt: string;
  items: OrderItemRecord[];
  payments: PaymentRecord[];
  shipment: ShipmentRecord | null;
}

export interface SkuInventorySnapshot {
  sku: string;
  productId: string;
  variantLabel: string;
  stockQuantity: number;
  reservedQuantity: number;
  available: number;
  unitsSold: number;
}

export interface CreateOrderStoreParams {
  orderRef: string;
  idempotencyKey: string;
  accessTokenHash: string;
  userId?: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: StoredAddress;
  billingAddress: StoredAddress;
  giftMessage: string;
  giftWrap: boolean;
  subtotalPaise: number;
  shippingPaise: number;
  giftWrapPaise: number;
  taxPaise: number;
  grandTotalPaise: number;
  preferredGateway: OrderPaymentChannel;
  reservationTtlMinutes: number;
  items: Array<{
    productId: string;
    productSlug: string;
    productName: string;
    sku: string;
    variantLabel: string;
    quantity: number;
    unitPricePaise: number;
    lineTotalPaise: number;
    imageUrl: string | null;
  }>;
}

export interface StoreRepository {
  readonly mode: "supabase" | "local-sandbox";
  getInventorySnapshot(skus?: string[]): Promise<Record<string, SkuInventorySnapshot>>;
  releaseExpiredReservations(): Promise<number>;
  createOrderWithReservations(params: CreateOrderStoreParams): Promise<{
    order: OrderRecord;
    createdNew: boolean;
  }>;
  getOrderByRef(orderRef: string): Promise<OrderRecord | null>;
  getOrderByProviderOrderId(
    provider: PaymentProvider,
    providerOrderId: string
  ): Promise<{ order: OrderRecord; payment: PaymentRecord } | null>;
  createOrReusePaymentAttempt(params: {
    orderId: string;
    provider: PaymentProvider;
    providerOrderId: string;
    paymentSessionId: string | null;
    amountPaise: number;
    idempotencyKey: string;
    rawStatus?: string | null;
  }): Promise<PaymentRecord>;
  updatePaymentPending(params: {
    orderId: string;
    provider: PaymentProvider;
    providerOrderId: string;
    providerPaymentId?: string | null;
    rawStatus?: string | null;
  }): Promise<void>;
  confirmOrderPayment(params: {
    orderId: string;
    provider: PaymentProvider;
    providerOrderId: string;
    providerPaymentId: string | null;
    rawStatus: string | null;
  }): Promise<{ newlyConfirmed: boolean; order: OrderRecord }>;
  failOrCancelOrderPayment(params: {
    orderId: string;
    provider: PaymentProvider;
    providerOrderId: string;
    targetStatus: "failed" | "cancelled";
    reason?: string | null;
  }): Promise<OrderRecord | null>;
  markOrderRefunded(params: {
    orderId: string;
    provider: PaymentProvider;
    providerOrderId: string;
    providerPaymentId?: string | null;
    rawStatus?: string | null;
  }): Promise<void>;
  recordWebhookEvent(params: {
    provider: PaymentProvider;
    providerEventId: string;
    eventType: string;
    providerOrderId: string | null;
    payloadSummary: Record<string, unknown>;
  }): Promise<{ isDuplicate: boolean; eventId: string | null }>;
  updateWebhookEventStatus(
    provider: PaymentProvider,
    providerEventId: string,
    status: "processed" | "ignored" | "failed",
    errorMessage?: string | null
  ): Promise<void>;
  claimConfirmationEmailSend(orderId: string): Promise<boolean>;
  saveNewsletterSubscriber(email: string): Promise<void>;
  saveContactInquiry(params: {
    fullName: string;
    email: string;
    phone?: string;
    companyName?: string;
    inquiryType: string;
    estimatedQuantity?: string;
    message: string;
  }): Promise<void>;
  createEmailOtp(params: {
    email: string;
    purpose: "signup";
    otpHash: string;
    expiresAt: string;
  }): Promise<void>;
  getLatestActiveEmailOtp(email: string, purpose: "signup"): Promise<EmailOtpRecord | null>;
  incrementEmailOtpAttempts(otpId: string): Promise<void>;
  consumeEmailOtp(otpId: string): Promise<void>;
  createUser(params: {
    fullName: string;
    email: string;
    passwordHash: string;
    phone?: string | null;
  }): Promise<UserRecord>;
  getUserByEmail(email: string): Promise<UserRecord | null>;
  getUserById(userId: string): Promise<UserRecord | null>;
  updateUserProfile(params: {
    userId: string;
    fullName: string;
    phone: string | null;
    defaultAddress: StoredAddress | null;
  }): Promise<UserRecord>;
  getOrdersForUser(userId: string, email: string): Promise<OrderRecord[]>;
  cancelOrder(params: {
    orderId: string;
    reason?: string | null;
  }): Promise<{ newlyCancelled: boolean; order: OrderRecord }>;
}
