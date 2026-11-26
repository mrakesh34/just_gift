import { Resend } from "resend";
import { brandConfig } from "@/lib/config/brand";
import { getResendConfig, getSiteUrl } from "@/lib/config/env";
import type { OrderRecord } from "@/lib/database/types";
import { formatInrFromPaise } from "@/lib/utilities/currency";
import { createOrderAccessToken } from "@/lib/orders/tokens";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildOrderTrackingUrl(order: OrderRecord): string {
  const token = createOrderAccessToken(order.orderRef, order.customerEmail);
  return `${getSiteUrl()}/order/${encodeURIComponent(order.orderRef)}?token=${encodeURIComponent(token)}`;
}

function renderOrderItemsRows(order: OrderRecord): string {
  return order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:10px 0;border-bottom:1px solid #e2dbd0;color:#1c1b19;">
          <strong>${escapeHtml(item.productName)}</strong><br/>
          <span style="font-size:12px;color:#59554e;">${escapeHtml(item.variantLabel)} · SKU ${escapeHtml(item.sku)} · Qty ${item.quantity}</span>
        </td>
        <td style="padding:10px 0;border-bottom:1px solid #e2dbd0;text-align:right;color:#1c1b19;white-space:nowrap;">
          ${escapeHtml(formatInrFromPaise(item.lineTotalPaise))}
        </td>
      </tr>`
    )
    .join("");
}

function wrapEmailLayout(title: string, subtitle: string, bodyHtml: string): string {
  return `
  <div style="background:#faf8f4;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1c1b19;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2dbd0;padding:32px;">
      <p style="margin:0 0 8px;font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#9a7b4f;">
        ${escapeHtml(brandConfig.name)}
      </p>
      <h1 style="margin:0 0 8px;font-family:Georgia,serif;font-size:26px;font-weight:500;color:#1c1b19;">
        ${escapeHtml(title)}
      </h1>
      <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#59554e;">
        ${escapeHtml(subtitle)}
      </p>
      ${bodyHtml}
      <hr style="border:none;border-top:1px solid #e2dbd0;margin:28px 0 20px;" />
      <p style="margin:0;font-size:12px;line-height:1.6;color:#59554e;">
        Questions regarding your order? Reply or write to
        <a href="mailto:${escapeHtml(brandConfig.contact.supportEmail)}" style="color:#243b31;">
          ${escapeHtml(brandConfig.contact.supportEmail)}
        </a>.
      </p>
    </div>
  </div>`;
}

export async function sendOrderPlacedEmail(order: OrderRecord): Promise<{
  sent: boolean;
  skippedReason?: string;
}> {
  const cfg = getResendConfig();
  if (!cfg.isConfigured) {
    console.info(
      `[Email] Resend not configured; skipping order-placed email for ${order.orderRef}.`
    );
    return { sent: false, skippedReason: "RESEND_NOT_CONFIGURED" };
  }

  const resend = new Resend(cfg.apiKey);
  const trackUrl = buildOrderTrackingUrl(order);
  const body = `
    <p style="font-size:14px;line-height:1.6;">
      Dear ${escapeHtml(order.customerName)}, we have reserved your selected items under order reference
      <strong>${escapeHtml(order.orderRef)}</strong> while payment verification completes.
    </p>
    <table style="width:100%;border-collapse:collapse;margin:16px 0;">
      ${renderOrderItemsRows(order)}
    </table>
    <p style="font-size:14px;text-align:right;margin:12px 0 24px;">
      <strong>Total: ${escapeHtml(formatInrFromPaise(order.grandTotalPaise))}</strong>
    </p>
    <a href="${escapeHtml(trackUrl)}" style="display:inline-block;background:#243b31;color:#faf8f4;text-decoration:none;padding:12px 22px;font-size:13px;letter-spacing:0.06em;text-transform:uppercase;">
      View Order Status
    </a>`;

  try {
    const { error } = await resend.emails.send({
      from: cfg.from,
      to: [order.customerEmail],
      subject: `Order Received — ${order.orderRef} | ${brandConfig.name}`,
      html: wrapEmailLayout(
        "Order Reserved",
        "Your items are held safely while payment confirmation completes.",
        body
      ),
    });
    if (error) {
      console.warn(`[Email] Failed order-placed send for ${order.orderRef}:`, error.message);
      return { sent: false, skippedReason: error.message };
    }
    return { sent: true };
  } catch (err) {
    console.warn(`[Email] Exception sending order-placed email:`, err);
    return { sent: false, skippedReason: "SEND_ERROR" };
  }
}

export async function sendPaymentConfirmedEmail(order: OrderRecord): Promise<{
  sent: boolean;
  skippedReason?: string;
}> {
  // Mandatory guard: never send payment-success email until payment is verified as paid
  if (order.paymentStatus !== "paid") {
    return { sent: false, skippedReason: "ORDER_NOT_PAID" };
  }

  const cfg = getResendConfig();
  if (!cfg.isConfigured) {
    console.info(
      `[Email] Resend not configured; skipping payment-confirmed email for ${order.orderRef}.`
    );
    return { sent: false, skippedReason: "RESEND_NOT_CONFIGURED" };
  }

  const resend = new Resend(cfg.apiKey);
  const trackUrl = buildOrderTrackingUrl(order);
  const addr = order.shippingAddress;

  const body = `
    <p style="font-size:14px;line-height:1.6;">
      Thank you, ${escapeHtml(order.customerName)}. Your payment for order
      <strong>${escapeHtml(order.orderRef)}</strong> has been verified and your order is now confirmed for preparation.
    </p>
    <table style="width:100%;border-collapse:collapse;margin:16px 0;">
      ${renderOrderItemsRows(order)}
    </table>
    <div style="font-size:13px;color:#59554e;line-height:1.7;margin-bottom:20px;">
      <div>Subtotal: ${escapeHtml(formatInrFromPaise(order.subtotalPaise))}</div>
      <div>Shipping: ${order.shippingPaise === 0 ? "Complimentary" : escapeHtml(formatInrFromPaise(order.shippingPaise))}</div>
      ${order.giftWrapPaise > 0 ? `<div>Signature Gift Box: ${escapeHtml(formatInrFromPaise(order.giftWrapPaise))}</div>` : ""}
      ${order.taxPaise > 0 ? `<div>Tax: ${escapeHtml(formatInrFromPaise(order.taxPaise))}</div>` : ""}
      <div style="color:#1c1b19;font-weight:600;margin-top:6px;">Amount Paid: ${escapeHtml(formatInrFromPaise(order.grandTotalPaise))}</div>
    </div>
    <div style="background:#f3efe7;padding:16px;margin-bottom:24px;font-size:13px;line-height:1.6;">
      <strong>Delivery Destination</strong><br/>
      ${escapeHtml(addr.fullName)}<br/>
      ${escapeHtml(addr.line1)}${addr.line2 ? `, ${escapeHtml(addr.line2)}` : ""}<br/>
      ${escapeHtml(addr.locality)}, ${escapeHtml(addr.city)}, ${escapeHtml(addr.state)} – ${escapeHtml(addr.pinCode)}
    </div>
    <a href="${escapeHtml(trackUrl)}" style="display:inline-block;background:#243b31;color:#faf8f4;text-decoration:none;padding:12px 22px;font-size:13px;letter-spacing:0.06em;text-transform:uppercase;">
      Track Your Order
    </a>`;

  try {
    const { error } = await resend.emails.send({
      from: cfg.from,
      to: [order.customerEmail],
      subject: `Payment Confirmed — ${order.orderRef} | ${brandConfig.name}`,
      html: wrapEmailLayout(
        "Thank You for Your Order",
        "Payment verified. Our studio team is preparing your items for insured dispatch.",
        body
      ),
    });
    if (error) {
      console.warn(`[Email] Failed payment-confirmed send for ${order.orderRef}:`, error.message);
      return { sent: false, skippedReason: error.message };
    }
    return { sent: true };
  } catch (err) {
    console.warn(`[Email] Exception sending payment-confirmed email:`, err);
    return { sent: false, skippedReason: "SEND_ERROR" };
  }
}

export async function sendOrderDispatchedEmail(order: OrderRecord): Promise<{
  sent: boolean;
  skippedReason?: string;
}> {
  const cfg = getResendConfig();
  if (!cfg.isConfigured) {
    console.info(
      `[Email] Resend not configured; skipping order-dispatched email for ${order.orderRef}.`
    );
    return { sent: false, skippedReason: "RESEND_NOT_CONFIGURED" };
  }

  const resend = new Resend(cfg.apiKey);
  const trackUrl = buildOrderTrackingUrl(order);
  const shipment = order.shipment;

  const body = `
    <p style="font-size:14px;line-height:1.6;">
      Good news, ${escapeHtml(order.customerName)} — your order
      <strong>${escapeHtml(order.orderRef)}</strong> has been dispatched.
    </p>
    <div style="background:#f3efe7;padding:16px;margin:20px 0;font-size:13px;line-height:1.7;">
      ${shipment?.carrier ? `<div><strong>Courier:</strong> ${escapeHtml(shipment.carrier)}</div>` : ""}
      ${shipment?.trackingNumber ? `<div><strong>AWB / Tracking Number:</strong> ${escapeHtml(shipment.trackingNumber)}</div>` : ""}
      ${shipment?.trackingUrl ? `<div><strong>Carrier Link:</strong> <a href="${escapeHtml(shipment.trackingUrl)}" style="color:#243b31;">Track Shipment</a></div>` : ""}
    </div>
    <a href="${escapeHtml(trackUrl)}" style="display:inline-block;background:#243b31;color:#faf8f4;text-decoration:none;padding:12px 22px;font-size:13px;letter-spacing:0.06em;text-transform:uppercase;">
      Open Order Tracking
    </a>`;

  try {
    const { error } = await resend.emails.send({
      from: cfg.from,
      to: [order.customerEmail],
      subject: `Order Dispatched — ${order.orderRef} | ${brandConfig.name}`,
      html: wrapEmailLayout(
        "Your Order Is on Its Way",
        "Your parcel has left our dispatch desk.",
        body
      ),
    });
    if (error) return { sent: false, skippedReason: error.message };
    return { sent: true };
  } catch {
    return { sent: false, skippedReason: "SEND_ERROR" };
  }
}
