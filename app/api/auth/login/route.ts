import { NextResponse } from "next/server";
import { sanitizeUser, setSessionCookie, verifyPassword } from "@/lib/auth/session";
import { getStoreRepository } from "@/lib/database";
import { checkRateLimit, getClientIp } from "@/lib/utilities/rate-limit";
import { loginSchema } from "@/lib/validation/auth";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`login:${ip}`, 15, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many login attempts. Please wait a minute." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  try {
    const parsed = loginSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message ?? "Enter email and password." },
        { status: 400 }
      );
    }

    const repo = getStoreRepository();
    const user = await repo.getUserByEmail(parsed.data.email);
    if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
      return NextResponse.json(
        { ok: false, error: "Invalid email or password." },
        { status: 401 }
      );
    }

    await setSessionCookie({ id: user.id, email: user.email });

    return NextResponse.json({
      ok: true,
      user: sanitizeUser(user),
    });
  } catch (err) {
    console.error("[Auth Login] Error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to log in right now." },
      { status: 500 }
    );
  }
}
