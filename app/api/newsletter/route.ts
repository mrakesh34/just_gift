import { NextResponse } from "next/server";
import { getStoreRepository } from "@/lib/database";
import { checkRateLimit, getClientIp } from "@/lib/utilities/rate-limit";
import { newsletterSchema } from "@/lib/validation/inquiries";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`newsletter:${ip}`, 10, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many signup attempts. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  try {
    const parsed = newsletterSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message ?? "Please enter a valid email address.",
        },
        { status: 400 }
      );
    }

    const repo = getStoreRepository();
    await repo.saveNewsletterSubscriber(parsed.data.email);

    return NextResponse.json({
      ok: true,
      message: "You are subscribed to Krishiv Enterprise updates and dispatches.",
    });
  } catch (err) {
    console.error("[Newsletter API] Error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to process subscription right now." },
      { status: 500 }
    );
  }
}
