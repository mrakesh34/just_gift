import { getSupabaseAdminClient } from "./supabase-admin";
import type {
  CreateOrderStoreParams,
  OrderItemRecord,
  OrderRecord,
  PaymentProvider,
  PaymentRecord,
  ShipmentRecord,
  SkuInventorySnapshot,
  StoredAddress,
  StoreRepository,
} from "./types";

function mapOrderRow(
  row: Record<string, unknown>,
  items: Record<string, unknown>[],
  payments: Record<string, unknown>[],
  shipment: Record<string, unknown> | null
): OrderRecord {
  return {
    id: String(row.id),
    orderRef: String(row.order_ref),
    idempotencyKey: row.idempotency_key ? String(row.idempotency_key) : null,
    accessTokenHash: String(row.access_token_hash),
    customerName: String(row.customer_name),
    customerEmail: String(row.customer_email),
    customerPhone: String(row.customer_phone),
    shippingAddress: row.shipping_address as StoredAddress,
    billingAddress: row.billing_address as StoredAddress,
    giftMessage: row.gift_message ? String(row.gift_message) : null,
    giftWrap: Boolean(row.gift_wrap),
    subtotalPaise: Number(row.subtotal_paise),
    shippingPaise: Number(row.shipping_paise),
    giftWrapPaise: Number(row.gift_wrap_paise),
    taxPaise: Number(row.tax_paise),
    grandTotalPaise: Number(row.grand_total_paise),
    currency: "INR",
    orderStatus: row.order_status as OrderRecord["orderStatus"],
    paymentStatus: row.payment_status as OrderRecord["paymentStatus"],
    preferredGateway: row.preferred_gateway as PaymentProvider,
    confirmationEmailSentAt: row.confirmation_email_sent_at
      ? String(row.confirmation_email_sent_at)
      : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    items: items.map(mapOrderItemRow),
    payments: payments.map(mapPaymentRow),
    shipment: shipment ? mapShipmentRow(shipment) : null,
  };
}

function mapOrderItemRow(row: Record<string, unknown>): OrderItemRecord {
  return {
    id: String(row.id),
    orderId: String(row.order_id),
    productId: String(row.product_id),
    productSlug: String(row.product_slug),
    productName: String(row.product_name),
    sku: String(row.sku),
    variantLabel: String(row.variant_label),
    quantity: Number(row.quantity),
    unitPricePaise: Number(row.unit_price_paise),
    lineTotalPaise: Number(row.line_total_paise),
    imageUrl: row.image_url ? String(row.image_url) : null,
  };
}

function mapPaymentRow(row: Record<string, unknown>): PaymentRecord {
  return {
    id: String(row.id),
    orderId: String(row.order_id),
    provider: row.provider as PaymentProvider,
    providerOrderId: String(row.provider_order_id),
    providerPaymentId: row.provider_payment_id ? String(row.provider_payment_id) : null,
    paymentSessionId: row.payment_session_id ? String(row.payment_session_id) : null,
    status: row.status as PaymentRecord["status"],
    amountPaise: Number(row.amount_paise),
    currency: "INR",
    idempotencyKey: String(row.idempotency_key),
    rawStatus: row.raw_status ? String(row.raw_status) : null,
    failureReason: row.failure_reason ? String(row.failure_reason) : null,
    verifiedAt: row.verified_at ? String(row.verified_at) : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapShipmentRow(row: Record<string, unknown>): ShipmentRecord {
  return {
    id: String(row.id),
    orderId: String(row.order_id),
    carrier: row.carrier ? String(row.carrier) : null,
    trackingNumber: row.tracking_number ? String(row.tracking_number) : null,
    trackingUrl: row.tracking_url ? String(row.tracking_url) : null,
    shippingStatus: row.shipping_status as ShipmentRecord["shippingStatus"],
    dispatchedAt: row.dispatched_at ? String(row.dispatched_at) : null,
    notes: row.notes ? String(row.notes) : null,
    updatedAt: String(row.updated_at),
  };
}

export class SupabaseStore implements StoreRepository {
  readonly mode = "supabase" as const;

  private async fetchFullOrderById(orderId: string): Promise<OrderRecord | null> {
    const supabase = getSupabaseAdminClient();
    const [orderRes, itemsRes, paymentsRes, shipmentRes] = await Promise.all([
      supabase.from("orders").select("*").eq("id", orderId).maybeSingle(),
      supabase.from("order_items").select("*").eq("order_id", orderId),
      supabase
        .from("payments")
        .select("*")
        .eq("order_id", orderId)
        .order("created_at", { ascending: true }),
      supabase.from("shipments").select("*").eq("order_id", orderId).maybeSingle(),
    ]);

    if (orderRes.error) throw new Error(orderRes.error.message);
    if (!orderRes.data) return null;

    return mapOrderRow(
      orderRes.data,
      itemsRes.data ?? [],
      paymentsRes.data ?? [],
      shipmentRes.data ?? null
    );
  }

  async releaseExpiredReservations(): Promise<number> {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase.rpc("release_expired_reservations");
    if (error) throw new Error(`Failed releasing expired reservations: ${error.message}`);
    return Number(data ?? 0);
  }

  async getInventorySnapshot(
    skus?: string[]
  ): Promise<Record<string, SkuInventorySnapshot>> {
    await this.releaseExpiredReservations();
    const supabase = getSupabaseAdminClient();
    let query = supabase.from("product_inventory").select("*");
    if (skus && skus.length > 0) {
      query = query.in("sku", skus);
    }
    const { data, error } = await query;
    if (error) throw new Error(`Failed loading inventory: ${error.message}`);

    const map: Record<string, SkuInventorySnapshot> = {};
    for (const row of data ?? []) {
      const stockQuantity = Number(row.stock_quantity);
      const reservedQuantity = Number(row.reserved_quantity);
      map[String(row.sku)] = {
        sku: String(row.sku),
        productId: String(row.product_id),
        variantLabel: String(row.variant_label),
        stockQuantity,
        reservedQuantity,
        available: Math.max(0, stockQuantity - reservedQuantity),
        unitsSold: Number(row.units_sold ?? 0),
      };
    }
    return map;
  }

  async createOrderWithReservations(params: CreateOrderStoreParams): Promise<{
    order: OrderRecord;
    createdNew: boolean;
  }> {
    const supabase = getSupabaseAdminClient();

    // Merge duplicate SKU lines so unique (order_id, sku) reservation succeeds cleanly
    const mergedItemsMap = new Map<string, CreateOrderStoreParams["items"][number]>();
    for (const item of params.items) {
      const existing = mergedItemsMap.get(item.sku);
      if (existing) {
        existing.quantity += item.quantity;
        existing.lineTotalPaise += item.lineTotalPaise;
      } else {
        mergedItemsMap.set(item.sku, { ...item });
      }
    }

    const rpcItems = Array.from(mergedItemsMap.values()).map((item) => ({
      product_id: item.productId,
      product_slug: item.productSlug,
      product_name: item.productName,
      sku: item.sku,
      variant_label: item.variantLabel,
      quantity: item.quantity,
      unit_price_paise: item.unitPricePaise,
      line_total_paise: item.lineTotalPaise,
      image_url: item.imageUrl,
    }));

    const { data, error } = await supabase.rpc("create_order_with_reservations", {
      p_order_ref: params.orderRef,
      p_idempotency_key: params.idempotencyKey,
      p_access_token_hash: params.accessTokenHash,
      p_customer_name: params.customerName,
      p_customer_email: params.customerEmail,
      p_customer_phone: params.customerPhone,
      p_shipping_address: params.shippingAddress,
      p_billing_address: params.billingAddress,
      p_gift_message: params.giftMessage,
      p_gift_wrap: params.giftWrap,
      p_subtotal_paise: params.subtotalPaise,
      p_shipping_paise: params.shippingPaise,
      p_gift_wrap_paise: params.giftWrapPaise,
      p_tax_paise: params.taxPaise,
      p_grand_total_paise: params.grandTotalPaise,
      p_preferred_gateway: params.preferredGateway,
      p_reservation_ttl_minutes: params.reservationTtlMinutes,
      p_items: rpcItems,
    });

    if (error) {
      throw new Error(error.message);
    }

    const row = Array.isArray(data) ? data[0] : data;
    if (!row?.order_id) {
      throw new Error("Order creation RPC did not return an order ID.");
    }

    const order = await this.fetchFullOrderById(String(row.order_id));
    if (!order) throw new Error("Created order could not be retrieved.");

    return {
      order,
      createdNew: Boolean(row.created_new),
    };
  }

  async getOrderByRef(orderRef: string): Promise<OrderRecord | null> {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("orders")
      .select("id")
      .eq("order_ref", orderRef.toUpperCase())
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!data) return null;
    return this.fetchFullOrderById(String(data.id));
  }

  async getOrderByProviderOrderId(
    provider: PaymentProvider,
    providerOrderId: string
  ): Promise<{ order: OrderRecord; payment: PaymentRecord } | null> {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("payments")
      .select("*")
      .eq("provider", provider)
      .eq("provider_order_id", providerOrderId)
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!data) return null;

    const order = await this.fetchFullOrderById(String(data.order_id));
    if (!order) return null;

    return {
      order,
      payment: mapPaymentRow(data),
    };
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
    const supabase = getSupabaseAdminClient();
    const { data: existing } = await supabase
      .from("payments")
      .select("*")
      .eq("idempotency_key", params.idempotencyKey)
      .maybeSingle();

    if (existing) {
      return mapPaymentRow(existing);
    }

    const { data, error } = await supabase
      .from("payments")
      .insert({
        order_id: params.orderId,
        provider: params.provider,
        provider_order_id: params.providerOrderId,
        payment_session_id: params.paymentSessionId,
        status: "created",
        amount_paise: params.amountPaise,
        currency: "INR",
        idempotency_key: params.idempotencyKey,
        raw_status: params.rawStatus ?? null,
      })
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return mapPaymentRow(data);
  }

  async updatePaymentPending(params: {
    orderId: string;
    provider: PaymentProvider;
    providerOrderId: string;
    providerPaymentId?: string | null;
    rawStatus?: string | null;
  }): Promise<void> {
    const supabase = getSupabaseAdminClient();
    await supabase
      .from("orders")
      .update({ payment_status: "pending", updated_at: new Date().toISOString() })
      .eq("id", params.orderId)
      .neq("payment_status", "paid");

    await supabase
      .from("payments")
      .update({
        status: "pending",
        provider_payment_id: params.providerPaymentId ?? undefined,
        raw_status: params.rawStatus ?? undefined,
        updated_at: new Date().toISOString(),
      })
      .eq("order_id", params.orderId)
      .eq("provider", params.provider)
      .eq("provider_order_id", params.providerOrderId)
      .neq("status", "captured");
  }

  async confirmOrderPayment(params: {
    orderId: string;
    provider: PaymentProvider;
    providerOrderId: string;
    providerPaymentId: string | null;
    rawStatus: string | null;
  }): Promise<{ newlyConfirmed: boolean; order: OrderRecord }> {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase.rpc("confirm_order_payment", {
      p_order_id: params.orderId,
      p_provider: params.provider,
      p_provider_order_id: params.providerOrderId,
      p_provider_payment_id: params.providerPaymentId,
      p_raw_status: params.rawStatus,
    });

    if (error) throw new Error(error.message);
    const order = await this.fetchFullOrderById(params.orderId);
    if (!order) throw new Error("ORDER_NOT_FOUND");
    return { newlyConfirmed: Boolean(data), order };
  }

  async failOrCancelOrderPayment(params: {
    orderId: string;
    provider: PaymentProvider;
    providerOrderId: string;
    targetStatus: "failed" | "cancelled";
    reason?: string | null;
  }): Promise<OrderRecord | null> {
    const supabase = getSupabaseAdminClient();
    const { error } = await supabase.rpc("release_order_reservations", {
      p_order_id: params.orderId,
      p_target_payment_status: params.targetStatus,
      p_failure_reason: params.reason ?? null,
    });
    if (error) throw new Error(error.message);
    return this.fetchFullOrderById(params.orderId);
  }

  async markOrderRefunded(params: {
    orderId: string;
    provider: PaymentProvider;
    providerOrderId: string;
    providerPaymentId?: string | null;
    rawStatus?: string | null;
  }): Promise<void> {
    const supabase = getSupabaseAdminClient();
    const nowIso = new Date().toISOString();
    await supabase
      .from("orders")
      .update({
        payment_status: "refunded",
        order_status: "refunded",
        updated_at: nowIso,
      })
      .eq("id", params.orderId);

    await supabase
      .from("payments")
      .update({
        status: "refunded",
        provider_payment_id: params.providerPaymentId ?? undefined,
        raw_status: params.rawStatus ?? undefined,
        updated_at: nowIso,
      })
      .eq("order_id", params.orderId)
      .eq("provider", params.provider)
      .eq("provider_order_id", params.providerOrderId);
  }

  async recordWebhookEvent(params: {
    provider: PaymentProvider;
    providerEventId: string;
    eventType: string;
    providerOrderId: string | null;
    payloadSummary: Record<string, unknown>;
  }): Promise<{ isDuplicate: boolean; eventId: string | null }> {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("webhook_events")
      .insert({
        provider: params.provider,
        provider_event_id: params.providerEventId,
        event_type: params.eventType,
        provider_order_id: params.providerOrderId,
        processing_status: "received",
        payload_summary: params.payloadSummary,
      })
      .select("id")
      .single();

    if (error) {
      if (error.code === "23505") {
        return { isDuplicate: true, eventId: null };
      }
      throw new Error(error.message);
    }

    return { isDuplicate: false, eventId: String(data.id) };
  }

  async updateWebhookEventStatus(
    provider: PaymentProvider,
    providerEventId: string,
    status: "processed" | "ignored" | "failed",
    errorMessage?: string | null
  ): Promise<void> {
    const supabase = getSupabaseAdminClient();
    await supabase
      .from("webhook_events")
      .update({
        processing_status: status,
        error_message: errorMessage ?? null,
      })
      .eq("provider", provider)
      .eq("provider_event_id", providerEventId);
  }

  async claimConfirmationEmailSend(orderId: string): Promise<boolean> {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("orders")
      .update({ confirmation_email_sent_at: new Date().toISOString() })
      .eq("id", orderId)
      .is("confirmation_email_sent_at", null)
      .select("id");

    if (error) return false;
    return Boolean(data && data.length > 0);
  }

  async saveNewsletterSubscriber(email: string): Promise<void> {
    const supabase = getSupabaseAdminClient();
    const { error } = await supabase
      .from("newsletter_subscribers")
      .upsert({ email: email.toLowerCase() }, { onConflict: "email" });
    if (error) throw new Error(error.message);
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
    const supabase = getSupabaseAdminClient();
    const { error } = await supabase.from("contact_inquiries").insert({
      full_name: params.fullName,
      email: params.email,
      phone: params.phone || null,
      company_name: params.companyName || null,
      inquiry_type: params.inquiryType,
      estimated_quantity: params.estimatedQuantity || null,
      message: params.message,
    });
    if (error) throw new Error(error.message);
  }
}
