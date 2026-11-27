import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { createValidatedOrder, OrderValidationError, toSanitizedPublicOrder } from "@/lib/orders";
import { checkRateLimit, getClientIp } from "@/lib/utilities/rate-limit";
import { createOrderSchema } from "@/lib/validation/checkout";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`orders:${ip}`, 12, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many checkout requests. Please wait a moment and try again." },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      }
    );
  }

  try {
    const json = await request.json();
    const parsed = createOrderSchema.safeParse(json);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          ok: false,
          error: firstIssue?.message ?? "Please verify all checkout details.",
          issues: parsed.error.issues.map((i) => ({
            path: i.path.join("."),
            message: i.message,
          })),
        },
        { status: 400 }
      );
    }

    const sessionUser = await getSessionUser();
    const { order, trackingToken, createdNew } = await createValidatedOrder(
      parsed.data,
      { userId: sessionUser?.id ?? null }
    );

    return NextResponse.json(
      {
        ok: true,
        createdNew,
        trackingToken,
        order: toSanitizedPublicOrder(order),
      },
      { status: createdNew ? 201 : 200 }
    );
  } catch (err) {
    if (err instanceof OrderValidationError) {
      return NextResponse.json(
        { ok: false, code: err.code, error: err.message },
        { status: err.statusCode }
      );
    }
    console.error("[Orders API] Creation error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to create order at the moment." },
      { status: 500 }
    );
  }
}
