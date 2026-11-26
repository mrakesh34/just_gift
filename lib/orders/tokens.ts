import crypto from "node:crypto";
import { getOrderTokenSecret } from "@/lib/config/env";
import { safeTimingEqual, sha256Hex } from "@/lib/utilities/crypto";

/**
 * Generates an HMAC-signed order tracking access token bound to orderRef + email.
 * The SHA-256 hash of this token is stored on the order row, while the raw token
 * is shared only with the checkout session and transactional confirmation email.
 */
export function createOrderAccessToken(orderRef: string, customerEmail: string): string {
  const secret = getOrderTokenSecret();
  const payload = `${orderRef.toUpperCase()}::${customerEmail.trim().toLowerCase()}`;
  return crypto.createHmac("sha256", secret).update(payload, "utf8").digest("base64url");
}

export function hashOrderAccessToken(token: string): string {
  return sha256Hex(token);
}

export function verifyOrderAccessToken(
  orderRef: string,
  customerEmail: string,
  storedTokenHash: string,
  suppliedToken?: string | null,
  suppliedEmail?: string | null
): boolean {
  if (suppliedToken) {
    const suppliedHash = hashOrderAccessToken(suppliedToken.trim());
    if (safeTimingEqual(suppliedHash, storedTokenHash)) {
      return true;
    }
    const derived = createOrderAccessToken(orderRef, customerEmail);
    if (safeTimingEqual(suppliedToken.trim(), derived)) {
      return true;
    }
  }

  if (suppliedEmail) {
    return (
      suppliedEmail.trim().toLowerCase() === customerEmail.trim().toLowerCase()
    );
  }

  return false;
}
