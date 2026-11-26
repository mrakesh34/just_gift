import crypto from "node:crypto";
import { getAllCatalogueSkus } from "@/lib/catalogue";
import type {
  CreateOrderStoreParams,
  OrderItemRecord,
  OrderRecord,
  PaymentProvider,
  PaymentRecord,
  ShipmentRecord,
  SkuInventorySnapshot,
  StoreRepository,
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

    const order: OrderRecord = {
      id: orderId,
      orderRef: params.orderRef,
      idempotencyKey: params.idempotencyKey,
      accessTokenHash: params.accessTokenHash,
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
      orderStatus: "pending_payment",
      paymentStatus: "unpaid",
      preferredGateway: params.preferredGateway,
      confirmationEmailSentAt: null,
      createdAt: nowIso,
      updatedAt: nowIso,
      items,
      payments: [],
      shipment,
    };

    for (const [sku, qty] of qtyBySku.entries()) {
      const inv = state.inventory.get(sku)!;
      inv.reservedQuantity += qty;
      inv.available = Math.max(0, inv.stockQuantity - inv.reservedQuantity);
      state.reservations.push({
        id: crypto.randomUUID(),
        orderId,
        sku,
        quantity: qty,
        status: "active",
        expiresAtMs,
      });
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
    if (order.orderStatus === "pending_payment") {
      order.orderStatus = "confirmed";
    }
    order.updatedAt = nowIso;

    for (const res of state.reservations) {
      if (res.orderId !== params.orderId) continue;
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
    if (params.targetStatus === "cancelled") {
      order.orderStatus = "cancelled";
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
}
