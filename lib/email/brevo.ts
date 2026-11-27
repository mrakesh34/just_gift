import { brandConfig } from "@/lib/config/brand";
import { getBrevoConfig, getSiteUrl } from "@/lib/config/env";
import type { OrderRecord } from "@/lib/database/types";
import { createOrderAccessToken } from "@/lib/orders/tokens";
import { formatInrFromPaise } from "@/lib/utilities/currency";

const BREVO_SMTP_ENDPOINT = "https://api.brevo.com/v3/smtp/email";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function parseSender(from: string): { name: string; email: string } {
  const match = from.match(/^(.*?)\s*<([^>]+)>$/);
  if (match) {
    return {
      name: match[1].replace(/^["']|["']$/g, "").trim() || brandConfig.name,
      email: match[2].trim(),
    };
  }
  return { name: brandConfig.name, email: from.trim() };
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

async function sendViaBrevo(params: {
  toEmail: string;
  toName: string;
  subject: string;
  htmlContent: string;
  orderRef: string;
  kind: string;
}): Promise<{ sent: boolean; skippedReason?: string }> {
  const cfg = getBrevoConfig();
  if (!cfg.isConfigured) {
    console.info(
      `[Email] Brevo not configured; skipping ${params.kind} email for ${params.orderRef}.`
    );
    return { sent: false, skippedReason: "BREVO_NOT_CONFIGURED" };
  }

  const sender = parseSender(cfg.from);
  try {
    const res = await fetch(BREVO_SMTP_ENDPOINT, {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "api-key": cfg.apiKey,
      },
      body: JSON.stringify({
        sender,
        to: [{ email: params.toEmail, name: params.toName }],
        subject: params.subject,
        htmlContent: params.htmlContent,
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => `HTTP ${res.status}`);
      console.warn(
        `[Email] Brevo failed ${params.kind} send for ${params.orderRef} (${res.status}):`,
        errText
      );
      return { sent: false, skippedReason: `BREVO_HTTP_${res.status}` };
    }

    return { sent: true };
  } catch (err) {
    console.warn(`[Email] Exception sending Brevo ${params.kind} email:`, err);
    return { sent: false, skippedReason: "SEND_ERROR" };
  }
}

export async function sendOrderPlacedEmail(order: OrderRecord): Promise<{
  sent: boolean;
  skippedReason?: string;
}> {
  const trackUrl = buildOrderTrackingUrl(order);
  const body = `
    <p style="font-size:14px;line-height:1.6;">
      Dear ${escapeHtml(order.customerName)}, we have reserved your selected items under order reference
      <strong>${escapeHtml(order.orderRef)}</strong> while online payment verification completes.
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

  return sendViaBrevo({
    toEmail: order.customerEmail,
    toName: order.customerName,
    subject: `Order Received — ${order.orderRef} | ${brandConfig.name}`,
    htmlContent: wrapEmailLayout(
      "Order Reserved",
      "Your items are held safely while payment confirmation completes.",
      body
    ),
    orderRef: order.orderRef,
    kind: "order-placed",
  });
}

export async function sendCodOrderConfirmedEmail(order: OrderRecord): Promise<{
  sent: boolean;
  skippedReason?: string;
}> {
  const trackUrl = buildOrderTrackingUrl(order);
  const addr = order.shippingAddress;

  const body = `
    <p style="font-size:14px;line-height:1.6;">
      Thank you, ${escapeHtml(order.customerName)}. Your Cash on Delivery order
      <strong>${escapeHtml(order.orderRef)}</strong> is confirmed and our studio team is preparing it for dispatch.
    </p>
    <table style="width:100%;border-collapse:collapse;margin:16px 0;">
      ${renderOrderItemsRows(order)}
    </table>
    <div style="font-size:13px;color:#59554e;line-height:1.7;margin-bottom:20px;">
      <div>Subtotal: ${escapeHtml(formatInrFromPaise(order.subtotalPaise))}</div>
      <div>Shipping: ${order.shippingPaise === 0 ? "Complimentary" : escapeHtml(formatInrFromPaise(order.shippingPaise))}</div>
      ${order.giftWrapPaise > 0 ? `<div>Signature Gift Box: ${escapeHtml(formatInrFromPaise(order.giftWrapPaise))}</div>` : ""}
      ${order.taxPaise > 0 ? `<div>Tax: ${escapeHtml(formatInrFromPaise(order.taxPaise))}</div>` : ""}
      <div style="color:#1c1b19;font-weight:600;margin-top:6px;">Payable on Delivery (COD): ${escapeHtml(formatInrFromPaise(order.grandTotalPaise))}</div>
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

  return sendViaBrevo({
    toEmail: order.customerEmail,
    toName: order.customerName,
    subject: `Order Confirmed (COD) — ${order.orderRef} | ${brandConfig.name}`,
    htmlContent: wrapEmailLayout(
      "Order Confirmed",
      "Cash on Delivery selected. Please keep the payable amount ready at delivery.",
      body
    ),
    orderRef: order.orderRef,
    kind: "cod-order-confirmed",
  });
}

export async function sendPaymentConfirmedEmail(order: OrderRecord): Promise<{
  sent: boolean;
  skippedReason?: string;
}> {
  // Mandatory guard: never send payment-success email until payment is verified as paid
  if (order.paymentStatus !== "paid") {
    return { sent: false, skippedReason: "ORDER_NOT_PAID" };
  }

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

  return sendViaBrevo({
    toEmail: order.customerEmail,
    toName: order.customerName,
    subject: `Payment Confirmed — ${order.orderRef} | ${brandConfig.name}`,
    htmlContent: wrapEmailLayout(
      "Thank You for Your Order",
      "Payment verified. Our studio team is preparing your items for insured dispatch.",
      body
    ),
    orderRef: order.orderRef,
    kind: "payment-confirmed",
  });
}

export async function sendOrderDispatchedEmail(order: OrderRecord): Promise<{
  sent: boolean;
  skippedReason?: string;
}> {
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

  return sendViaBrevo({
    toEmail: order.customerEmail,
    toName: order.customerName,
    subject: `Order Dispatched — ${order.orderRef} | ${brandConfig.name}`,
    htmlContent: wrapEmailLayout(
      "Your Order Is on Its Way",
      "Your parcel has left our dispatch desk.",
      body
    ),
    orderRef: order.orderRef,
    kind: "order-dispatched",
  });
}

export async function sendSignupOtpEmail(params: {
  email: string;
  fullName?: string;
  otpCode: string;
}): Promise<{ sent: boolean; skippedReason?: string }> {
  const recipientName = params.fullName?.trim() || "Valued Guest";
  const body = `
    <p style="font-size:15px;line-height:1.6;">
      Dear ${escapeHtml(recipientName)}, use the one-time verification code below to verify your email address and complete your ${escapeHtml(brandConfig.name)} account registration.
    </p>
    <div style="margin:24px 0;padding:18px 24px;background:#f3efe7;border:1px solid #c9bfb0;text-align:center;">
      <span style="font-family:ui-monospace,SFMono-Regular,monospace;font-size:28px;font-weight:700;letter-spacing:0.28em;color:#1c1b19;">
        ${escapeHtml(params.otpCode)}
      </span>
    </div>
    <p style="font-size:13px;line-height:1.6;color:#59554e;">
      This code expires in <strong>10 minutes</strong>. Do not share this code with anyone. If you did not request an account, you can safely ignore this email.
    </p>`;

  return sendViaBrevo({
    toEmail: params.email,
    toName: recipientName,
    subject: `${params.otpCode} is your verification code | ${brandConfig.name}`,
    htmlContent: wrapEmailLayout(
      "Verify Your Email Address",
      "Enter this 6-digit OTP to create your account.",
      body
    ),
    orderRef: "SIGNUP_OTP",
    kind: "signup-otp",
  });
}

export async function sendOrderCancelledEmail(
  order: OrderRecord,
  requiresManualRefund: boolean
): Promise<{ sent: boolean; skippedReason?: string }> {
  const trackUrl = buildOrderTrackingUrl(order);
  const refundParagraph = requiresManualRefund
    ? `<p style="font-size:14px;line-height:1.6;background:#f3efe7;border:1px solid #c9bfb0;padding:14px;">
        <strong>Refund Notice:</strong> Your online payment of <strong>${escapeHtml(formatInrFromPaise(order.grandTotalPaise))}</strong> was captured prior to cancellation. Our support team will initiate your refund manually to your original payment method within 5–7 business days.
      </p>`
    : `<p style="font-size:14px;line-height:1.6;color:#59554e;">
        No payment was captured for this order, so no refund action is required.
      </p>`;

  const body = `
    <p style="font-size:14px;line-height:1.6;">
      Dear ${escapeHtml(order.customerName)}, your order
      <strong>${escapeHtml(order.orderRef)}</strong> has been cancelled as requested.
    </p>
    ${refundParagraph}
    <table style="width:100%;border-collapse:collapse;margin:16px 0;">
      ${renderOrderItemsRows(order)}
    </table>
    <a href="${escapeHtml(trackUrl)}" style="display:inline-block;background:#243b31;color:#faf8f4;text-decoration:none;padding:12px 22px;font-size:13px;letter-spacing:0.06em;text-transform:uppercase;">
      View Order Summary
    </a>`;

  return sendViaBrevo({
    toEmail: order.customerEmail,
    toName: order.customerName,
    subject: `Order Cancelled — ${order.orderRef} | ${brandConfig.name}`,
    htmlContent: wrapEmailLayout(
      "Order Cancelled",
      "Your order cancellation has been recorded.",
      body
    ),
    orderRef: order.orderRef,
    kind: "order-cancelled",
  });
}
