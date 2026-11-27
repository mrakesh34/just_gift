import crypto from "node:crypto";
import { getAllCatalogueSkus } from "@/lib/catalogue";
import type {
  CreateOrderStoreParams,
  EmailOtpRecord,
  OrderItemRecord,
  OrderRecord,
  PaymentProvider,
  PaymentRecord,
  ShipmentRecord,
  SkuInventorySnapshot,
  StoredAddress,
  StoreRepository,
  UserRecord,
} from "./types";

interface LocalReservation {
  id: string;
  orderId: string;
  sku: string;
  quantity: number;
  status: "active" | "confirmed" | "released" | "expired";
  expiresAtMs: number;
}

interface LocalWebhookEvent {
  id: string;
  provider: PaymentProvider;
  providerEventId: string;
  eventType: string;
  providerOrderId: string | null;
  processingStatus: "received" | "processed" | "ignored" | "failed";
  errorMessage: string | null;
  payloadSummary: Record<string, unknown>;
  receivedAt: string;
}

interface LocalSandboxState {
  inventory: Map<string, SkuInventorySnapshot>;
  ordersById: Map<string, OrderRecord>;
  orderIdByRef: Map<string, string>;
  orderIdByIdempotency: Map<string, string>;
  reservations: LocalReservation[];
  webhookEvents: Map<string, LocalWebhookEvent>;
  newsletterEmails: Set<string>;
  inquiries: Array<Record<string, unknown>>;
  usersById: Map<string, UserRecord>;
  userIdByEmail: Map<string, string>;
  emailOtps: EmailOtpRecord[];
}

function createInitialState(): LocalSandboxState {
  const inventory = new Map<string, SkuInventorySnapshot>();
  for (const item of getAllCatalogueSkus()) {
    inventory.set(item.sku, {
      sku: item.sku,
      productId: item.productId,
      variantLabel: item.variantLabel,
      stockQuantity: item.seedStock,
      reservedQuantity: 0,
      available: item.seedStock,
      unitsSold: 0,
    });
  }
  return {
    inventory,
    ordersById: new Map(),
    orderIdByRef: new Map(),
    orderIdByIdempotency: new Map(),
    reservations: [],
    webhookEvents: new Map(),
    newsletterEmails: new Set(),
    inquiries: [],
    usersById: new Map(),
    userIdByEmail: new Map(),
    emailOtps: [],
  };
}

const globalForSandbox = globalThis as unknown as {
  __tgeLocalSandboxState?: LocalSandboxState;
};

function getState(): LocalSandboxState {
  if (!globalForSandbox.__tgeLocalSandboxState) {
    globalForSandbox.__tgeLocalSandboxState = createInitialState();
  }
  return globalForSandbox.__tgeLocalSandboxState;
}

export function resetLocalSandboxState() {
  globalForSandbox.__tgeLocalSandboxState = createInitialState();
}

export function setLocalSandboxSkuStock(sku: string, stockQuantity: number) {
  const state = getState();
  const existing = state.inventory.get(sku);
  if (!existing) throw new Error(`Unknown SKU: ${sku}`);
  existing.stockQuantity = Math.max(0, stockQuantity);
  existing.available = Math.max(0, existing.stockQuantity - existing.reservedQuantity);
}

export function expireLocalSandboxReservationsNow() {
  const state = getState();
  for (const res of state.reservations) {
    if (res.status === "active") {
      res.expiresAtMs = Date.now() - 1000;
    }
  }
}

export class LocalSandboxStore implements StoreRepository {
  readonly mode = "local-sandbox" as const;

  async releaseExpiredReservations(): Promise<number> {
    const state = getState();
    const now = Date.now();
    let count = 0;

    for (const res of state.reservations) {
      if (res.status === "active" && res.expiresAtMs < now) {
        res.status = "expired";
        const inv = state.inventory.get(res.sku);
        if (inv) {
          inv.reservedQuantity = Math.max(0, inv.reservedQuantity - res.quantity);
          inv.available = Math.max(0, inv.stockQuantity - inv.reservedQuantity);
        }
        count += 1;
      }
    }
    return count;
  }

  async getInventorySnapshot(
    skus?: string[]
  ): Promise<Record<string, SkuInventorySnapshot>> {
    await this.releaseExpiredReservations();
    const state = getState();
    const result: Record<string, SkuInventorySnapshot> = {};
    for (const [sku, inv] of state.inventory.entries()) {
      if (skus && !skus.includes(sku)) continue;
      result[sku] = { ...inv };
    }
    return result;
  }

  async createOrderWithReservations(params: CreateOrderStoreParams): Promise<{
    order: OrderRecord;
    createdNew: boolean;
  }> {
    await this.releaseExpiredReservations();
    const state = getState();

    const existingId = state.orderIdByIdempotency.get(params.idempotencyKey);
    if (existingId) {
      const existing = state.ordersById.get(existingId);
      if (existing) {
        return { order: structuredClone(existing), createdNew: false };
      }
    }

    // Aggregate quantities per SKU before validation in case duplicates appear
    const qtyBySku = new Map<string, number>();
    for (const item of params.items) {
      qtyBySku.set(item.sku, (qtyBySku.get(item.sku) ?? 0) + item.quantity);
    }

    for (const [sku, requestedQty] of qtyBySku.entries()) {
      const inv = state.inventory.get(sku);
      if (!inv) {
        throw new Error(`SKU_NOT_FOUND:${sku}`);
      }
      if (inv.stockQuantity - inv.reservedQuantity < requestedQty) {
        throw new Error(`INSUFFICIENT_STOCK:${sku}`);
      }
    }

    const orderId = crypto.randomUUID();
    const nowIso = new Date().toISOString();
    const expiresAtMs =
      Date.now() + Math.max(5, params.reservationTtlMinutes) * 60_000;

    const items: OrderItemRecord[] = params.items.map((item) => ({
      id: crypto.randomUUID(),
      orderId,
      productId: item.productId,
      productSlug: item.productSlug,
      productName: item.productName,
      sku: item.sku,
      variantLabel: item.variantLabel,
      quantity: item.quantity,
      unitPricePaise: item.unitPricePaise,
      lineTotalPaise: item.lineTotalPaise,
      imageUrl: item.imageUrl,
    }));

    const shipment: ShipmentRecord = {
      id: crypto.randomUUID(),
      orderId,
      carrier: null,
      trackingNumber: null,
      trackingUrl: null,
      shippingStatus: "awaiting_fulfilment",
      dispatchedAt: null,
      notes: null,
      updatedAt: nowIso,
    };

    const isCod = params.preferredGateway === "cod";

    const order: OrderRecord = {
      id: orderId,
      orderRef: params.orderRef,
      idempotencyKey: params.idempotencyKey,
      accessTokenHash: params.accessTokenHash,
      userId: params.userId ?? null,
      customerName: params.customerName,
      customerEmail: params.customerEmail,
      customerPhone: params.customerPhone,
      shippingAddress: params.shippingAddress,
      billingAddress: params.billingAddress,
      giftMessage: params.giftMessage || null,
      giftWrap: params.giftWrap,
      subtotalPaise: params.subtotalPaise,
      shippingPaise: params.shippingPaise,
      giftWrapPaise: params.giftWrapPaise,
      taxPaise: params.taxPaise,
      grandTotalPaise: params.grandTotalPaise,
      currency: "INR",
      orderStatus: isCod ? "confirmed" : "pending_payment",
      paymentStatus: "unpaid",
      preferredGateway: params.preferredGateway,
      confirmationEmailSentAt: null,
      cancelledAt: null,
      cancellationReason: null,
      createdAt: nowIso,
      updatedAt: nowIso,
      items,
      payments: [],
      shipment,
    };

    for (const [sku, qty] of qtyBySku.entries()) {
      const inv = state.inventory.get(sku)!;
      if (isCod) {
        inv.stockQuantity = Math.max(0, inv.stockQuantity - qty);
        inv.unitsSold += qty;
        inv.available = Math.max(0, inv.stockQuantity - inv.reservedQuantity);
        state.reservations.push({
          id: crypto.randomUUID(),
          orderId,
          sku,
          quantity: qty,
          status: "confirmed",
          expiresAtMs,
        });
      }
      // Online orders do not reserve stock upfront; stock is deducted only when payment succeeds.
    }

    state.ordersById.set(orderId, order);
    state.orderIdByRef.set(order.orderRef, orderId);
    state.orderIdByIdempotency.set(params.idempotencyKey, orderId);

    return { order: structuredClone(order), createdNew: true };
  }

  async getOrderByRef(orderRef: string): Promise<OrderRecord | null> {
    const state = getState();
    const id = state.orderIdByRef.get(orderRef.toUpperCase());
    if (!id) return null;
    const order = state.ordersById.get(id);
    return order ? structuredClone(order) : null;
  }

  async getOrderByProviderOrderId(
    provider: PaymentProvider,
    providerOrderId: string
  ): Promise<{ order: OrderRecord; payment: PaymentRecord } | null> {
    const state = getState();
    for (const order of state.ordersById.values()) {
      const payment = order.payments.find(
        (p) => p.provider === provider && p.providerOrderId === providerOrderId
      );
      if (payment) {
        return {
          order: structuredClone(order),
          payment: structuredClone(payment),
        };
      }
    }
    return null;
  }

  async createOrReusePaymentAttempt(params: {
    orderId: string;
    provider: PaymentProvider;
    providerOrderId: string;
    paymentSessionId: string | null;
    amountPaise: number;
    idempotencyKey: string;
    rawStatus?: string | null;
  }): Promise<PaymentRecord> {
    const state = getState();
    const order = state.ordersById.get(params.orderId);
    if (!order) throw new Error("ORDER_NOT_FOUND");

    const byIdem = order.payments.find(
      (p) => p.idempotencyKey === params.idempotencyKey
    );
    if (byIdem) return structuredClone(byIdem);

    const nowIso = new Date().toISOString();
    const record: PaymentRecord = {
      id: crypto.randomUUID(),
      orderId: params.orderId,
      provider: params.provider,
      providerOrderId: params.providerOrderId,
      providerPaymentId: null,
      paymentSessionId: params.paymentSessionId,
      status: "created",
      amountPaise: params.amountPaise,
      currency: "INR",
      idempotencyKey: params.idempotencyKey,
      rawStatus: params.rawStatus ?? null,
      failureReason: null,
      verifiedAt: null,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    order.payments.push(record);
    order.updatedAt = nowIso;
    return structuredClone(record);
  }

  async updatePaymentPending(params: {
    orderId: string;
    provider: PaymentProvider;
    providerOrderId: string;
    providerPaymentId?: string | null;
    rawStatus?: string | null;
  }): Promise<void> {
    const state = getState();
    const order = state.ordersById.get(params.orderId);
    if (!order || order.paymentStatus === "paid") return;

    const nowIso = new Date().toISOString();
    order.paymentStatus = "pending";
    order.updatedAt = nowIso;
    const payment = order.payments.find(
      (p) =>
        p.provider === params.provider && p.providerOrderId === params.providerOrderId
    );
    if (payment) {
      payment.status = "pending";
      if (params.providerPaymentId) {
        payment.providerPaymentId = params.providerPaymentId;
      }
      if (params.rawStatus) payment.rawStatus = params.rawStatus;
      payment.updatedAt = nowIso;
    }
  }

  async confirmOrderPayment(params: {
    orderId: string;
    provider: PaymentProvider;
    providerOrderId: string;
    providerPaymentId: string | null;
    rawStatus: string | null;
  }): Promise<{ newlyConfirmed: boolean; order: OrderRecord }> {
    const state = getState();
    const order = state.ordersById.get(params.orderId);
    if (!order) throw new Error("ORDER_NOT_FOUND");

    const nowIso = new Date().toISOString();
    const payment = order.payments.find(
      (p) =>
        p.provider === params.provider && p.providerOrderId === params.providerOrderId
    );
    if (payment) {
      payment.status = "captured";
      payment.providerPaymentId = params.providerPaymentId ?? payment.providerPaymentId;
      payment.rawStatus = params.rawStatus ?? payment.rawStatus;
      payment.verifiedAt = payment.verifiedAt ?? nowIso;
      payment.updatedAt = nowIso;
    }

    if (order.paymentStatus === "paid") {
      return { newlyConfirmed: false, order: structuredClone(order) };
    }

    order.paymentStatus = "paid";
    if (order.orderStatus === "pending_payment" || order.orderStatus === "failed") {
      order.orderStatus = "confirmed";
    }
    order.updatedAt = nowIso;

    let handledViaReservations = false;
    for (const res of state.reservations) {
      if (res.orderId !== params.orderId) continue;
      handledViaReservations = true;
      const inv = state.inventory.get(res.sku);
      if (res.status === "active") {
        if (inv) {
          inv.stockQuantity = Math.max(0, inv.stockQuantity - res.quantity);
          inv.reservedQuantity = Math.max(0, inv.reservedQuantity - res.quantity);
          inv.available = Math.max(0, inv.stockQuantity - inv.reservedQuantity);
          inv.unitsSold += res.quantity;
        }
        res.status = "confirmed";
      } else if (res.status === "expired" || res.status === "released") {
        if (inv) {
          inv.stockQuantity = Math.max(0, inv.stockQuantity - res.quantity);
          inv.available = Math.max(0, inv.stockQuantity - inv.reservedQuantity);
          inv.unitsSold += res.quantity;
        }
        res.status = "confirmed";
      }
    }

    if (!handledViaReservations) {
      for (const item of order.items) {
        const inv = state.inventory.get(item.sku);
        if (inv) {
          inv.stockQuantity = Math.max(0, inv.stockQuantity - item.quantity);
          inv.available = Math.max(0, inv.stockQuantity - inv.reservedQuantity);
          inv.unitsSold += item.quantity;
        }
      }
    }

    return { newlyConfirmed: true, order: structuredClone(order) };
  }

  async failOrCancelOrderPayment(params: {
    orderId: string;
    provider: PaymentProvider;
    providerOrderId: string;
    targetStatus: "failed" | "cancelled";
    reason?: string | null;
  }): Promise<OrderRecord | null> {
    const state = getState();
    const order = state.ordersById.get(params.orderId);
    if (!order) return null;
    if (order.paymentStatus === "paid") return structuredClone(order);

    const nowIso = new Date().toISOString();
    order.paymentStatus = params.targetStatus;
    order.orderStatus = params.targetStatus;
    if (params.reason) {
      order.cancellationReason = params.reason;
    }
    order.updatedAt = nowIso;

    const payment = order.payments.find(
      (p) =>
        p.provider === params.provider && p.providerOrderId === params.providerOrderId
    );
    if (payment && (payment.status === "created" || payment.status === "pending")) {
      payment.status = params.targetStatus;
      payment.failureReason = params.reason ?? payment.failureReason;
      payment.updatedAt = nowIso;
    }

    for (const res of state.reservations) {
      if (res.orderId === params.orderId && res.status === "active") {
        res.status = "released";
        const inv = state.inventory.get(res.sku);
        if (inv) {
          inv.reservedQuantity = Math.max(0, inv.reservedQuantity - res.quantity);
          inv.available = Math.max(0, inv.stockQuantity - inv.reservedQuantity);
        }
      }
    }

    return structuredClone(order);
  }

  async markOrderRefunded(params: {
    orderId: string;
    provider: PaymentProvider;
    providerOrderId: string;
    providerPaymentId?: string | null;
    rawStatus?: string | null;
  }): Promise<void> {
    const state = getState();
    const order = state.ordersById.get(params.orderId);
    if (!order) return;

    const nowIso = new Date().toISOString();
    order.paymentStatus = "refunded";
    order.orderStatus = "refunded";
    order.updatedAt = nowIso;

    const payment = order.payments.find(
      (p) =>
        p.provider === params.provider && p.providerOrderId === params.providerOrderId
    );
    if (payment) {
      payment.status = "refunded";
      if (params.providerPaymentId) {
        payment.providerPaymentId = params.providerPaymentId;
      }
      if (params.rawStatus) payment.rawStatus = params.rawStatus;
      payment.updatedAt = nowIso;
    }
  }

  async recordWebhookEvent(params: {
    provider: PaymentProvider;
    providerEventId: string;
    eventType: string;
    providerOrderId: string | null;
    payloadSummary: Record<string, unknown>;
  }): Promise<{ isDuplicate: boolean; eventId: string | null }> {
    const state = getState();
    const key = `${params.provider}::${params.providerEventId}`;
    if (state.webhookEvents.has(key)) {
      return { isDuplicate: true, eventId: state.webhookEvents.get(key)!.id };
    }
    const id = crypto.randomUUID();
    state.webhookEvents.set(key, {
      id,
      provider: params.provider,
      providerEventId: params.providerEventId,
      eventType: params.eventType,
      providerOrderId: params.providerOrderId,
      processingStatus: "received",
      errorMessage: null,
      payloadSummary: params.payloadSummary,
      receivedAt: new Date().toISOString(),
    });
    return { isDuplicate: false, eventId: id };
  }

  async updateWebhookEventStatus(
    provider: PaymentProvider,
    providerEventId: string,
    status: "processed" | "ignored" | "failed",
    errorMessage?: string | null
  ): Promise<void> {
    const state = getState();
    const key = `${provider}::${providerEventId}`;
    const ev = state.webhookEvents.get(key);
    if (ev) {
      ev.processingStatus = status;
      ev.errorMessage = errorMessage ?? null;
    }
  }

  async claimConfirmationEmailSend(orderId: string): Promise<boolean> {
    const state = getState();
    const order = state.ordersById.get(orderId);
    if (!order) return false;
    if (order.confirmationEmailSentAt) return false;
    order.confirmationEmailSentAt = new Date().toISOString();
    return true;
  }

  async saveNewsletterSubscriber(email: string): Promise<void> {
    const state = getState();
    state.newsletterEmails.add(email.toLowerCase());
  }

  async saveContactInquiry(params: {
    fullName: string;
    email: string;
    phone?: string;
    companyName?: string;
    inquiryType: string;
    estimatedQuantity?: string;
    message: string;
  }): Promise<void> {
    const state = getState();
    state.inquiries.push({ ...params, createdAt: new Date().toISOString() });
  }

  async createEmailOtp(params: {
    email: string;
    purpose: "signup";
    otpHash: string;
    expiresAt: string;
  }): Promise<void> {
    const state = getState();
    state.emailOtps.push({
      id: crypto.randomUUID(),
      email: params.email.toLowerCase(),
      purpose: params.purpose,
      otpHash: params.otpHash,
      attempts: 0,
      expiresAt: params.expiresAt,
      consumedAt: null,
      createdAt: new Date().toISOString(),
    });
  }

  async getLatestActiveEmailOtp(
    email: string,
    purpose: "signup"
  ): Promise<EmailOtpRecord | null> {
    const state = getState();
    const targetEmail = email.toLowerCase();
    const matches = state.emailOtps
      .filter(
        (otp) =>
          otp.email === targetEmail &&
          otp.purpose === purpose &&
          otp.consumedAt === null
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    return matches[0] ? structuredClone(matches[0]) : null;
  }

  async incrementEmailOtpAttempts(otpId: string): Promise<void> {
    const state = getState();
    const otp = state.emailOtps.find((o) => o.id === otpId);
    if (otp) otp.attempts += 1;
  }

  async consumeEmailOtp(otpId: string): Promise<void> {
    const state = getState();
    const otp = state.emailOtps.find((o) => o.id === otpId);
    if (otp) otp.consumedAt = new Date().toISOString();
  }

  async createUser(params: {
    fullName: string;
    email: string;
    passwordHash: string;
    phone?: string | null;
  }): Promise<UserRecord> {
    const state = getState();
    const normalizedEmail = params.email.toLowerCase();
    if (state.userIdByEmail.has(normalizedEmail)) {
      throw new Error("USER_ALREADY_EXISTS");
    }
    const nowIso = new Date().toISOString();
    const user: UserRecord = {
      id: crypto.randomUUID(),
      fullName: params.fullName,
      email: normalizedEmail,
      phone: params.phone ?? null,
      defaultAddress: null,
      passwordHash: params.passwordHash,
      emailVerifiedAt: nowIso,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    state.usersById.set(user.id, user);
    state.userIdByEmail.set(normalizedEmail, user.id);
    return structuredClone(user);
  }

  async getUserByEmail(email: string): Promise<UserRecord | null> {
    const state = getState();
    const id = state.userIdByEmail.get(email.toLowerCase());
    if (!id) return null;
    const user = state.usersById.get(id);
    return user ? structuredClone(user) : null;
  }

  async getUserById(userId: string): Promise<UserRecord | null> {
    const state = getState();
    const user = state.usersById.get(userId);
    return user ? structuredClone(user) : null;
  }

  async updateUserProfile(params: {
    userId: string;
    fullName: string;
    phone: string | null;
    defaultAddress: StoredAddress | null;
  }): Promise<UserRecord> {
    const state = getState();
    const user = state.usersById.get(params.userId);
    if (!user) throw new Error("USER_NOT_FOUND");
    user.fullName = params.fullName;
    user.phone = params.phone;
    user.defaultAddress = params.defaultAddress ? structuredClone(params.defaultAddress) : null;
    user.updatedAt = new Date().toISOString();
    return structuredClone(user);
  }

  async getOrdersForUser(userId: string, email: string): Promise<OrderRecord[]> {
    const state = getState();
    const normalizedEmail = email.toLowerCase();
    const results: OrderRecord[] = [];
    for (const order of state.ordersById.values()) {
      if (
        order.userId === userId ||
        order.customerEmail.toLowerCase() === normalizedEmail
      ) {
        results.push(structuredClone(order));
      }
    }
    results.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return results;
  }

  async cancelOrder(params: {
    orderId: string;
    reason?: string | null;
  }): Promise<{ newlyCancelled: boolean; order: OrderRecord }> {
    const state = getState();
    const order = state.ordersById.get(params.orderId);
    if (!order) throw new Error("ORDER_NOT_FOUND");

    if (
      order.orderStatus === "cancelled" ||
      order.orderStatus === "failed" ||
      order.orderStatus === "refunded" ||
      order.orderStatus === "delivered"
    ) {
      return { newlyCancelled: false, order: structuredClone(order) };
    }

    if (
      order.orderStatus !== "pending_payment" &&
      order.orderStatus !== "confirmed" &&
      order.orderStatus !== "processing"
    ) {
      throw new Error("ORDER_NOT_CANCELLABLE");
    }

    const shipStatus = order.shipment?.shippingStatus;
    if (
      shipStatus === "dispatched" ||
      shipStatus === "in_transit" ||
      shipStatus === "out_for_delivery" ||
      shipStatus === "delivered"
    ) {
      throw new Error("ORDER_ALREADY_DISPATCHED");
    }

    const wasPaidOrCod = order.paymentStatus === "paid" || order.preferredGateway === "cod";
    const nowIso = new Date().toISOString();
    order.orderStatus = "cancelled";
    if (order.paymentStatus !== "paid") {
      order.paymentStatus = "cancelled";
    }
    order.cancelledAt = nowIso;
    order.cancellationReason = params.reason?.trim() || order.cancellationReason || null;
    order.updatedAt = nowIso;

    for (const p of order.payments) {
      if (p.status === "created" || p.status === "pending") {
        p.status = "cancelled";
        p.failureReason = params.reason?.trim() || "Cancelled by customer";
        p.updatedAt = nowIso;
      }
    }

    let restoredViaReservations = false;
    for (const res of state.reservations) {
      if (res.orderId !== params.orderId) continue;
      restoredViaReservations = true;
      const inv = state.inventory.get(res.sku);
      if (res.status === "active") {
        if (inv) {
          inv.reservedQuantity = Math.max(0, inv.reservedQuantity - res.quantity);
          inv.available = Math.max(0, inv.stockQuantity - inv.reservedQuantity);
        }
        res.status = "released";
      } else if (res.status === "confirmed") {
        if (inv) {
          inv.stockQuantity += res.quantity;
          inv.unitsSold = Math.max(0, inv.unitsSold - res.quantity);
          inv.available = Math.max(0, inv.stockQuantity - inv.reservedQuantity);
        }
        res.status = "released";
      }
    }

    if (!restoredViaReservations && wasPaidOrCod) {
      for (const item of order.items) {
        const inv = state.inventory.get(item.sku);
        if (inv) {
          inv.stockQuantity += item.quantity;
          inv.unitsSold = Math.max(0, inv.unitsSold - item.quantity);
          inv.available = Math.max(0, inv.stockQuantity - inv.reservedQuantity);
        }
      }
    }

    return { newlyCancelled: true, order: structuredClone(order) };
  }
}
