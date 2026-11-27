import { NextResponse } from "next/server";
import { generateNumericOtp, hashOtpCode } from "@/lib/auth/session";
import { getBrevoConfig, getPaymentEnvironment } from "@/lib/config/env";
import { getStoreRepository } from "@/lib/database";
import { sendSignupOtpEmail } from "@/lib/email/brevo";
import { checkRateLimit, getClientIp } from "@/lib/utilities/rate-limit";
import { sendOtpSchema } from "@/lib/validation/auth";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const ipLimit = checkRateLimit(`send-otp-ip:${ip}`, 10, 60_000);
  if (!ipLimit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many OTP requests. Please wait a minute." },
      { status: 429, headers: { "Retry-After": String(ipLimit.retryAfterSeconds) } }
    );
  }

  try {
    const parsed = sendOtpSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message ?? "Enter a valid email." },
        { status: 400 }
      );
    }

    const emailLimit = checkRateLimit(`send-otp-email:${parsed.data.email}`, 3, 120_000);
    if (!emailLimit.allowed) {
      return NextResponse.json(
        { ok: false, error: "Please wait a moment before requesting another OTP." },
        { status: 429, headers: { "Retry-After": String(emailLimit.retryAfterSeconds) } }
      );
    }

    const repo = getStoreRepository();
    const existing = await repo.getUserByEmail(parsed.data.email);
    if (existing) {
      return NextResponse.json(
        { ok: false, error: "An account with this email already exists. Please log in instead." },
        { status: 409 }
      );
    }

    const otpCode = generateNumericOtp();
    const otpHash = hashOtpCode(parsed.data.email, otpCode);
    const expiresAt = new Date(Date.now() + 10 * 60_000).toISOString();

    await repo.createEmailOtp({
      email: parsed.data.email,
      purpose: "signup",
      otpHash,
      expiresAt,
    });

    const emailResult = await sendSignupOtpEmail({
      email: parsed.data.email,
      fullName: parsed.data.fullName,
      otpCode,
    });

    const brevo = getBrevoConfig();
    if (!emailResult.sent && brevo.isConfigured) {
      return NextResponse.json(
        {
          ok: false,
          error: "Unable to deliver OTP email right now. Please verify email address and try again.",
        },
        { status: 502 }
      );
    }

    const includeDevOtpPreview =
      !brevo.isConfigured &&
      getPaymentEnvironment() === "sandbox" &&
      process.env.NODE_ENV !== "production";

    if (includeDevOtpPreview) {
      console.info(`[Auth Sandbox] Signup OTP for ${parsed.data.email}: ${otpCode}`);
    }

    return NextResponse.json({
      ok: true,
      message: brevo.isConfigured
        ? "Verification OTP sent to your email. Check your inbox (valid for 10 minutes)."
        : "Sandbox OTP generated (Brevo key not set).",
      ...(includeDevOtpPreview ? { devOtpPreview: otpCode } : {}),
    });
  } catch (err) {
    console.error("[Auth Send OTP] Error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to send verification OTP right now." },
      { status: 500 }
    );
  }
}
