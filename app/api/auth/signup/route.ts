import { NextResponse } from "next/server";
import {
  hashPassword,
  sanitizeUser,
  setSessionCookie,
  verifyOtpHash,
} from "@/lib/auth/session";
import { getStoreRepository } from "@/lib/database";
import { checkRateLimit, getClientIp } from "@/lib/utilities/rate-limit";
import { signupWithOtpSchema } from "@/lib/validation/auth";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`signup:${ip}`, 10, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many registration attempts. Please wait a minute." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  try {
    const parsed = signupWithOtpSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message ?? "Verify all fields." },
        { status: 400 }
      );
    }

    const repo = getStoreRepository();
    const existing = await repo.getUserByEmail(parsed.data.email);
    if (existing) {
      return NextResponse.json(
        { ok: false, error: "An account with this email already exists. Please log in." },
        { status: 409 }
      );
    }

    const latestOtp = await repo.getLatestActiveEmailOtp(parsed.data.email, "signup");
    if (!latestOtp) {
      return NextResponse.json(
        { ok: false, error: "No active OTP found. Please request a verification code first." },
        { status: 400 }
      );
    }

    if (new Date(latestOtp.expiresAt).getTime() < Date.now()) {
      return NextResponse.json(
        { ok: false, error: "OTP has expired. Please request a new verification code." },
        { status: 400 }
      );
    }

    if (latestOtp.attempts >= 5) {
      return NextResponse.json(
        { ok: false, error: "Too many incorrect OTP attempts. Please request a new code." },
        { status: 429 }
      );
    }

    if (!verifyOtpHash(parsed.data.email, parsed.data.otp, latestOtp.otpHash)) {
      await repo.incrementEmailOtpAttempts(latestOtp.id);
      return NextResponse.json(
        { ok: false, error: "Incorrect verification OTP. Please check your email and try again." },
        { status: 400 }
      );
    }

    await repo.consumeEmailOtp(latestOtp.id);
    const passwordHash = hashPassword(parsed.data.password);

    const user = await repo.createUser({
      fullName: parsed.data.fullName,
      email: parsed.data.email,
      passwordHash,
      phone: parsed.data.phone ? parsed.data.phone : null,
    });

    await setSessionCookie({ id: user.id, email: user.email });

    return NextResponse.json(
      { ok: true, user: sanitizeUser(user) },
      { status: 201 }
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "USER_ALREADY_EXISTS") {
      return NextResponse.json(
        { ok: false, error: "An account with this email already exists." },
        { status: 409 }
      );
    }
    console.error("[Auth Signup] Error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to create account right now." },
      { status: 500 }
    );
  }
}
