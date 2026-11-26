import { NextResponse } from "next/server";
import { getStoreRepository } from "@/lib/database";
import { toSanitizedPublicOrder } from "@/lib/orders";
import { createOrderAccessToken, verifyOrderAccessToken } from "@/lib/orders/tokens";
import { ensureDynamicRequest } from "@/lib/utilities/next-dynamic";
import { checkRateLimit, getClientIp } from "@/lib/utilities/rate-limit";
import { trackingLookupSchema } from "@/lib/validation/inquiries";

export async function GET(request: Request) {
  await ensureDynamicRequest();
  const ip = getClientIp(request);
  const limit = checkRateLimit(`tracking:${ip}`, 20, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many tracking requests. Please wait a minute." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  try {
    const url = new URL(request.url);
    const parsed = trackingLookupSchema.safeParse({
      orderRef: url.searchParams.get("order_ref") ?? "",
      token: url.searchParams.get("token") || undefined,
      email: url.searchParams.get("email") || undefined,
    });

    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message ?? "Invalid tracking parameters.",
        },
        { status: 400 }
      );
    }

    const repo = getStoreRepository();
    const order = await repo.getOrderByRef(parsed.data.orderRef);

    // Return identical generic 404 for unknown order or failed verification to prevent enumeration
    if (!order) {
      return NextResponse.json(
        { ok: false, error: "No matching order found with the provided credentials." },
        { status: 404 }
      );
    }

    const authorized = verifyOrderAccessToken(
      order.orderRef,
      order.customerEmail,
      order.accessTokenHash,
      parsed.data.token,
      parsed.data.email
    );

    if (!authorized) {
      return NextResponse.json(
        { ok: false, error: "No matching order found with the provided credentials." },
        { status: 404 }
      );
    }

    const trackingToken = createOrderAccessToken(order.orderRef, order.customerEmail);

    return NextResponse.json({
      ok: true,
      trackingToken,
      order: toSanitizedPublicOrder(order),
    });
  } catch (err) {
    console.error("[Tracking API] Lookup failed:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to fetch order tracking details." },
      { status: 500 }
    );
  }
}
