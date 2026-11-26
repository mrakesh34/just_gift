import crypto from "node:crypto";

/**
 * Constant-time string comparison to prevent timing side-channel leaks
 * during HMAC signature and tracking token checks.
 */
export function safeTimingEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export function sha256Hex(value: string): string {
  return crypto.createHash("sha256").update(value, "utf8").digest("hex");
}

export function generateTrackingToken(): string {
  return crypto.randomBytes(24).toString("base64url");
}

export function generateOrderReference(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `TGE-${y}${m}${d}-${suffix}`;
}
