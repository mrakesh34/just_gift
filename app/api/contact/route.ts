import { NextResponse } from "next/server";
import { getStoreRepository } from "@/lib/database";
import { checkRateLimit, getClientIp } from "@/lib/utilities/rate-limit";
import { contactInquirySchema } from "@/lib/validation/inquiries";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`contact:${ip}`, 8, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many inquiry submissions. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  try {
    const parsed = contactInquirySchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message ?? "Please review your inquiry fields.",
        },
        { status: 400 }
      );
    }

    const repo = getStoreRepository();
    await repo.saveContactInquiry(parsed.data);

    return NextResponse.json({
      ok: true,
      message:
        "Thank you for reaching out. Our gifting concierge will respond within one business day.",
    });
  } catch (err) {
    console.error("[Contact API] Error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to submit inquiry at this moment." },
      { status: 500 }
    );
  }
}
