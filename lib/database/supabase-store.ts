import { getSupabaseAdminClient } from "./supabase-admin";
import type {
  CreateOrderStoreParams,
  EmailOtpRecord,
  OrderItemRecord,
  OrderPaymentChannel,
  OrderRecord,
  PaymentProvider,
  PaymentRecord,
  ShipmentRecord,
  SkuInventorySnapshot,
  StoredAddress,
  StoreRepository,
  UserRecord,
} from "./types";

function mapUserRow(row: Record<string, unknown>): UserRecord {
  return {
    id: String(row.id),
    fullName: String(row.full_name),
    email: String(row.email),
    phone: row.phone ? String(row.phone) : null,
    defaultAddress: row.default_address
      ? (row.default_address as StoredAddress)
      : null,
    passwordHash: String(row.password_hash),
    emailVerifiedAt: String(row.email_verified_at),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapEmailOtpRow(row: Record<string, unknown>): EmailOtpRecord {
  return {
    id: String(row.id),
    email: String(row.email),
    purpose: "signup",
    otpHash: String(row.otp_hash),
    attempts: Number(row.attempts ?? 0),
    expiresAt: String(row.expires_at),
    consumedAt: row.consumed_at ? String(row.consumed_at) : null,
    createdAt: String(row.created_at),
  };
}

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
    userId: row.user_id ? String(row.user_id) : null,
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
    preferredGateway: row.preferred_gateway as OrderPaymentChannel,
    confirmationEmailSentAt: row.confirmation_email_sent_at
      ? String(row.confirmation_email_sent_at)
      : null,
    cancelledAt: row.cancelled_at ? String(row.cancelled_at) : null,
    cancellationReason: row.cancellation_reason
      ? String(row.cancellation_reason)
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
    if (error) {
      if (error.code === "PGRST202" || error.message.includes("schema cache")) {
        throw new Error(
          `Supabase schema not initialized or schema cache stale (${error.message}). Run supabase/migrations/001_initial_schema.sql and supabase/seed.sql in your Supabase SQL Editor.`
        );
      }
      throw new Error(`Failed releasing expired reservations: ${error.message}`);
    }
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
      ...(params.userId ? { p_user_id: params.userId } : {}),
    });

    if (error) {
      throw new Error(error.message);
    }

    const row = Array.isArray(data) ? data[0] : data;
    if (!row?.order_id) {
      throw new Error("Order creation RPC did not return an order ID.");
    }

    const orderId = String(row.order_id);
    const createdNew = Boolean(row.created_new);

    // Ensure unpaid online orders never hold reserved stock even if pre-004 RPC ran
    if (createdNew && params.preferredGateway !== "cod") {
      const { data: activeRes } = await supabase
        .from("inventory_reservations")
        .select("id, sku, quantity")
        .eq("order_id", orderId)
        .eq("status", "active");

      if (activeRes && activeRes.length > 0) {
        const resIds = activeRes.map((r) => String(r.id));
        await supabase
          .from("inventory_reservations")
          .update({ status: "released", updated_at: new Date().toISOString() })
          .in("id", resIds);

        for (const r of activeRes) {
          const sku = String(r.sku);
          const qty = Number(r.quantity);
          const { data: invRow } = await supabase
            .from("product_inventory")
            .select("reserved_quantity")
            .eq("sku", sku)
            .maybeSingle();
          if (invRow) {
            await supabase
              .from("product_inventory")
              .update({
                reserved_quantity: Math.max(0, Number(invRow.reserved_quantity) - qty),
                updated_at: new Date().toISOString(),
              })
              .eq("sku", sku);
          }
        }
      }
    }

    const order = await this.fetchFullOrderById(orderId);
    if (!order) throw new Error("Created order could not be retrieved.");

    return {
      order,
      createdNew,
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

    // Ensure order_status reflects failed payment (falls back gracefully if pre-004 check constraint exists)
    const order = await this.fetchFullOrderById(params.orderId);
    if (
      order &&
      order.paymentStatus !== "paid" &&
      order.orderStatus !== params.targetStatus
    ) {
      const { error: statusErr } = await supabase
        .from("orders")
        .update({
          order_status: params.targetStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("id", params.orderId)
        .neq("payment_status", "paid");

      if (statusErr && statusErr.code === "23514" && params.targetStatus === "failed") {
        await supabase
          .from("orders")
          .update({
            order_status: "cancelled",
            updated_at: new Date().toISOString(),
          })
          .eq("id", params.orderId)
          .neq("payment_status", "paid");
      }

      return this.fetchFullOrderById(params.orderId);
    }

    return order;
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

  async createEmailOtp(params: {
    email: string;
    purpose: "signup";
    otpHash: string;
    expiresAt: string;
  }): Promise<void> {
    const supabase = getSupabaseAdminClient();
    const { error } = await supabase.from("email_otps").insert({
      email: params.email.toLowerCase(),
      purpose: params.purpose,
      otp_hash: params.otpHash,
      expires_at: params.expiresAt,
    });
    if (error) throw new Error(error.message);
  }

  async getLatestActiveEmailOtp(
    email: string,
    purpose: "signup"
  ): Promise<EmailOtpRecord | null> {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("email_otps")
      .select("*")
      .eq("email", email.toLowerCase())
      .eq("purpose", purpose)
      .is("consumed_at", null)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data ? mapEmailOtpRow(data) : null;
  }

  async incrementEmailOtpAttempts(otpId: string): Promise<void> {
    const supabase = getSupabaseAdminClient();
    const { data } = await supabase
      .from("email_otps")
      .select("attempts")
      .eq("id", otpId)
      .maybeSingle();
    const current = Number(data?.attempts ?? 0);
    await supabase
      .from("email_otps")
      .update({ attempts: current + 1 })
      .eq("id", otpId);
  }

  async consumeEmailOtp(otpId: string): Promise<void> {
    const supabase = getSupabaseAdminClient();
    await supabase
      .from("email_otps")
      .update({ consumed_at: new Date().toISOString() })
      .eq("id", otpId);
  }

  async createUser(params: {
    fullName: string;
    email: string;
    passwordHash: string;
    phone?: string | null;
  }): Promise<UserRecord> {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("users")
      .insert({
        full_name: params.fullName,
        email: params.email.toLowerCase(),
        password_hash: params.passwordHash,
        phone: params.phone ?? null,
      })
      .select("*")
      .single();

    if (error) {
      if (error.code === "23505") {
        throw new Error("USER_ALREADY_EXISTS");
      }
      throw new Error(error.message);
    }
    return mapUserRow(data);
  }

  async getUserByEmail(email: string): Promise<UserRecord | null> {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("email", email.toLowerCase())
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data ? mapUserRow(data) : null;
  }

  async getUserById(userId: string): Promise<UserRecord | null> {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("id", userId)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data ? mapUserRow(data) : null;
  }

  async updateUserProfile(params: {
    userId: string;
    fullName: string;
    phone: string | null;
    defaultAddress: StoredAddress | null;
  }): Promise<UserRecord> {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("users")
      .update({
        full_name: params.fullName,
        phone: params.phone,
        default_address: params.defaultAddress,
        updated_at: new Date().toISOString(),
      })
      .eq("id", params.userId)
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return mapUserRow(data);
  }

  async getOrdersForUser(userId: string, email: string): Promise<OrderRecord[]> {
    const supabase = getSupabaseAdminClient();
    const normalizedEmail = email.toLowerCase();

    const [byUserRes, byEmailRes] = await Promise.all([
      supabase
        .from("orders")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false }),
      supabase
        .from("orders")
        .select("*")
        .ilike("customer_email", normalizedEmail)
        .order("created_at", { ascending: false }),
    ]);

    if (byUserRes.error) throw new Error(byUserRes.error.message);
    if (byEmailRes.error) throw new Error(byEmailRes.error.message);

    const mergedById = new Map<string, Record<string, unknown>>();
    for (const row of [...(byUserRes.data ?? []), ...(byEmailRes.data ?? [])]) {
      mergedById.set(String(row.id), row);
    }

    const orderRows = Array.from(mergedById.values()).sort((a, b) =>
      String(b.created_at).localeCompare(String(a.created_at))
    );

    if (orderRows.length === 0) return [];

    const orderIds = orderRows.map((r) => String(r.id));
    const [itemsRes, paymentsRes, shipmentsRes] = await Promise.all([
      supabase.from("order_items").select("*").in("order_id", orderIds),
      supabase
        .from("payments")
        .select("*")
        .in("order_id", orderIds)
        .order("created_at", { ascending: true }),
      supabase.from("shipments").select("*").in("order_id", orderIds),
    ]);

    const itemsByOrder = new Map<string, Record<string, unknown>[]>();
    for (const row of itemsRes.data ?? []) {
      const oid = String(row.order_id);
      const list = itemsByOrder.get(oid) ?? [];
      list.push(row);
      itemsByOrder.set(oid, list);
    }

    const paymentsByOrder = new Map<string, Record<string, unknown>[]>();
    for (const row of paymentsRes.data ?? []) {
      const oid = String(row.order_id);
      const list = paymentsByOrder.get(oid) ?? [];
      list.push(row);
      paymentsByOrder.set(oid, list);
    }

    const shipmentByOrder = new Map<string, Record<string, unknown>>();
    for (const row of shipmentsRes.data ?? []) {
      shipmentByOrder.set(String(row.order_id), row);
    }

    return orderRows.map((row) => {
      const oid = String(row.id);
      return mapOrderRow(
        row,
        itemsByOrder.get(oid) ?? [],
        paymentsByOrder.get(oid) ?? [],
        shipmentByOrder.get(oid) ?? null
      );
    });
  }

  async cancelOrder(params: {
    orderId: string;
    reason?: string | null;
  }): Promise<{ newlyCancelled: boolean; order: OrderRecord }> {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase.rpc("cancel_customer_order", {
      p_order_id: params.orderId,
      p_reason: params.reason ?? null,
    });

    if (error) throw new Error(error.message);
    const order = await this.fetchFullOrderById(params.orderId);
    if (!order) throw new Error("ORDER_NOT_FOUND");
    return { newlyCancelled: Boolean(data), order };
  }
}
