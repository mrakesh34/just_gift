import { findProductAndVariantBySku } from "@/lib/catalogue";
import { calculateOrderTotals, getCommerceConfig } from "@/lib/config/commerce";
import {
  getActiveOnlineGateway,
  getCashfreeServerConfig,
  getPaymentEnvironment,
  getRazorpayServerConfig,
  isCodEnabled,
} from "@/lib/config/env";
import {
  getStoreRepository,
  type OrderPaymentChannel,
  type OrderRecord,
} from "@/lib/database";
import { sendCodOrderConfirmedEmail } from "@/lib/email/brevo";
import { generateOrderReference } from "@/lib/utilities/crypto";
import type { CreateOrderInput } from "@/lib/validation/checkout";
import { createOrderAccessToken, hashOrderAccessToken } from "./tokens";

export class OrderValidationError extends Error {
  readonly code: string;
  readonly statusCode: number;

  constructor(code: string, message: string, statusCode = 400) {
    super(message);
    this.code = code;
    this.statusCode = statusCode;
  }
}

export interface SanitizedPublicOrder {
  orderRef: string;
  customerName: string;
  orderStatus: OrderRecord["orderStatus"];
  paymentStatus: OrderRecord["paymentStatus"];
  paymentMethod: "online" | "cod";
  subtotalPaise: number;
  shippingPaise: number;
  giftWrapPaise: number;
  taxPaise: number;
  grandTotalPaise: number;
  currency: "INR";
  giftMessage: string | null;
  giftWrap: boolean;
  shippingDestination: {
    city: string;
    state: string;
    pinCode: string;
  };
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
  shipment: {
    shippingStatus: string;
    carrier: string | null;
    trackingNumber: string | null;
    trackingUrl: string | null;
    dispatchedAt: string | null;
  } | null;
  latestPayment: {
    provider: string;
    providerOrderId: string;
    providerPaymentId: string | null;
    status: string;
    verifiedAt: string | null;
  } | null;
  cancelledAt: string | null;
  cancellationReason: string | null;
  canCancel: boolean;
  createdAt: string;
}

export function isOrderCancellable(order: OrderRecord): boolean {
  if (
    order.orderStatus !== "pending_payment" &&
    order.orderStatus !== "confirmed" &&
    order.orderStatus !== "processing"
  ) {
    return false;
  }
  const shipStatus = order.shipment?.shippingStatus;
  if (
    shipStatus === "dispatched" ||
    shipStatus === "in_transit" ||
    shipStatus === "out_for_delivery" ||
    shipStatus === "delivered"
  ) {
    return false;
  }
  return true;
}

export function toSanitizedPublicOrder(order: OrderRecord): SanitizedPublicOrder {
  const latestPayment =
    order.payments.length > 0 ? order.payments[order.payments.length - 1] : null;

  return {
    orderRef: order.orderRef,
    customerName: order.customerName,
    orderStatus: order.orderStatus,
    paymentStatus: order.paymentStatus,
    paymentMethod: order.preferredGateway === "cod" ? "cod" : "online",
    subtotalPaise: order.subtotalPaise,
    shippingPaise: order.shippingPaise,
    giftWrapPaise: order.giftWrapPaise,
    taxPaise: order.taxPaise,
    grandTotalPaise: order.grandTotalPaise,
    currency: order.currency,
    giftMessage: order.giftMessage,
    giftWrap: order.giftWrap,
    shippingDestination: {
      city: order.shippingAddress.city,
      state: order.shippingAddress.state,
      pinCode: order.shippingAddress.pinCode,
    },
    items: order.items.map((item) => ({
      productId: item.productId,
      productSlug: item.productSlug,
      productName: item.productName,
      sku: item.sku,
      variantLabel: item.variantLabel,
      quantity: item.quantity,
      unitPricePaise: item.unitPricePaise,
      lineTotalPaise: item.lineTotalPaise,
      imageUrl: item.imageUrl,
    })),
    shipment: order.shipment
      ? {
          shippingStatus: order.shipment.shippingStatus,
          carrier: order.shipment.carrier,
          trackingNumber: order.shipment.trackingNumber,
          trackingUrl: order.shipment.trackingUrl,
          dispatchedAt: order.shipment.dispatchedAt,
        }
      : null,
    latestPayment: latestPayment
      ? {
          provider: latestPayment.provider,
          providerOrderId: latestPayment.providerOrderId,
          providerPaymentId: latestPayment.providerPaymentId,
          status: latestPayment.status,
          verifiedAt: latestPayment.verifiedAt,
        }
      : null,
    cancelledAt: order.cancelledAt ?? null,
    cancellationReason: order.cancellationReason ?? null,
    canCancel: isOrderCancellable(order),
    createdAt: order.createdAt,
  };
}

/**
 * Authoritatively validates cart items against server catalogue prices,
 * computes integer paise totals, reserves SKU stock atomically, and persists the order.
 */
export async function createValidatedOrder(
  input: CreateOrderInput,
  options?: { userId?: string | null }
): Promise<{
  order: OrderRecord;
  trackingToken: string;
  createdNew: boolean;
}> {
  const commerce = getCommerceConfig();
  const repo = getStoreRepository();

  if (input.paymentMethod === "cod" && !isCodEnabled()) {
    throw new OrderValidationError(
      "COD_DISABLED",
      "Cash on Delivery is currently unavailable. Please choose Online Payment.",
      400
    );
  }

  let preferredGateway: OrderPaymentChannel;
  if (input.paymentMethod === "cod") {
    preferredGateway = "cod";
  } else if (
    input.paymentMethod === "cashfree" ||
    input.paymentMethod === "razorpay"
  ) {
    preferredGateway = input.paymentMethod;
  } else {
    preferredGateway = getActiveOnlineGateway();
  }

  if (preferredGateway !== "cod" && getPaymentEnvironment() === "production") {
    const gatewayConfigured =
      preferredGateway === "cashfree"
        ? getCashfreeServerConfig().isConfigured
        : getRazorpayServerConfig().isConfigured;
    if (!gatewayConfigured) {
      throw new OrderValidationError(
        "ONLINE_GATEWAY_NOT_CONFIGURED",
        `${
          preferredGateway === "razorpay" ? "Razorpay" : "Cashfree"
        } online payment is temporarily unavailable. Please choose another payment method.`,
        503
      );
    }
  }

  // Merge duplicate SKUs in cart payload cleanly
  const quantityBySku = new Map<string, number>();
  for (const line of input.items) {
    quantityBySku.set(line.sku, (quantityBySku.get(line.sku) ?? 0) + line.quantity);
  }

  let subtotalPaise = 0;
  let allItemsAreGiftKits = true;

  const validatedItems: Array<{
    productId: string;
    productSlug: string;
    productName: string;
    sku: string;
    variantLabel: string;
    quantity: number;
    unitPricePaise: number;
    lineTotalPaise: number;
    imageUrl: string | null;
  }> = [];

  for (const [sku, quantity] of quantityBySku.entries()) {
    const match = findProductAndVariantBySku(sku);
    if (!match) {
      throw new OrderValidationError(
        "INVALID_SKU",
        `Selected item (${sku}) is no longer available in our catalogue.`,
        400
      );
    }

    const { product, variant } = match;
    if (product.productType !== "gift_kit") {
      allItemsAreGiftKits = false;
    }

    const lineTotalPaise = product.pricePaise * quantity;
    subtotalPaise += lineTotalPaise;

    validatedItems.push({
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      sku: variant.sku,
      variantLabel: variant.label,
      quantity,
      unitPricePaise: product.pricePaise,
      lineTotalPaise,
      imageUrl: variant.image ?? product.images[0]?.src ?? null,
    });
  }

  if (subtotalPaise <= 0 || validatedItems.length === 0) {
    throw new OrderValidationError("EMPTY_ORDER", "Your cart is empty.", 400);
  }

  const pricing = calculateOrderTotals({
    subtotalPaise,
    giftWrapRequested: input.giftWrap,
    allItemsAreGiftKits,
  });

  const orderRef = generateOrderReference();
  const trackingToken = createOrderAccessToken(orderRef, input.customer.email);
  const accessTokenHash = hashOrderAccessToken(trackingToken);

  const billingAddress =
    input.billingSameAsShipping || !input.billingAddress
      ? input.shippingAddress
      : input.billingAddress;

  try {
    const { order, createdNew } = await repo.createOrderWithReservations({
      orderRef,
      idempotencyKey: input.idempotencyKey,
      accessTokenHash,
      userId: options?.userId ?? null,
      customerName: input.customer.fullName,
      customerEmail: input.customer.email,
      customerPhone: input.customer.phone,
      shippingAddress: {
        ...input.shippingAddress,
        line2: input.shippingAddress.line2 ?? "",
        landmark: input.shippingAddress.landmark ?? "",
      },
      billingAddress: {
        ...billingAddress,
        line2: billingAddress.line2 ?? "",
        landmark: billingAddress.landmark ?? "",
      },
      giftMessage: input.giftMessage ?? "",
      giftWrap: input.giftWrap,
      subtotalPaise: pricing.subtotalPaise,
      shippingPaise: pricing.shippingPaise,
      giftWrapPaise: pricing.giftWrapPaise,
      taxPaise: pricing.taxPaise,
      grandTotalPaise: pricing.grandTotalPaise,
      preferredGateway,
      reservationTtlMinutes: commerce.reservationTtlMinutes,
      items: validatedItems,
    });

    const effectiveToken = createdNew
      ? trackingToken
      : createOrderAccessToken(order.orderRef, order.customerEmail);

    if (createdNew && order.preferredGateway === "cod") {
      const claimed = await repo.claimConfirmationEmailSend(order.id);
      if (claimed) {
        await sendCodOrderConfirmedEmail(order);
      }
    }

    return { order, trackingToken: effectiveToken, createdNew };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to create order.";
    if (msg.startsWith("INSUFFICIENT_STOCK:")) {
      const sku = msg.split(":")[1] ?? "";
      const item = validatedItems.find((i) => i.sku === sku);
      throw new OrderValidationError(
        "INSUFFICIENT_STOCK",
        item
          ? `Insufficient inventory available for ${item.productName} (${item.variantLabel}). Please adjust your quantity.`
          : "Requested quantity exceeds currently available inventory.",
        409
      );
    }
    if (msg.startsWith("SKU_NOT_FOUND:")) {
      throw new OrderValidationError(
        "SKU_NOT_FOUND",
        "One or more selected SKUs could not be located in inventory.",
        400
      );
    }
    throw err;
  }
}
