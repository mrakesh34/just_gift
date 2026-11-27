import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getOrderTokenSecret } from "@/lib/config/env";
import { getStoreRepository, type StoredAddress, type UserRecord } from "@/lib/database";

const SESSION_COOKIE_NAME = "tge_user_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days

export interface SanitizedUser {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  defaultAddress: StoredAddress | null;
  emailVerifiedAt: string;
  createdAt: string;
}

export function sanitizeUser(user: UserRecord): SanitizedUser {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    defaultAddress: user.defaultAddress,
    emailVerifiedAt: user.emailVerifiedAt,
    createdAt: user.createdAt,
  };
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;

  const actualBuf = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, "hex");
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

export function generateNumericOtp(): string {
  return String(crypto.randomInt(100000, 1000000));
}

export function hashOtpCode(email: string, otpCode: string): string {
  return crypto
    .createHmac("sha256", getOrderTokenSecret())
    .update(`otp:${email.toLowerCase().trim()}:${otpCode.trim()}`)
    .digest("hex");
}

export function verifyOtpHash(
  email: string,
  otpCode: string,
  expectedHash: string
): boolean {
  const actualHex = hashOtpCode(email, otpCode);
  const actualBuf = Buffer.from(actualHex, "hex");
  const expectedBuf = Buffer.from(expectedHash, "hex");
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

interface SessionPayload {
  uid: string;
  email: string;
  exp: number;
}

function signSessionPayload(payloadB64: string): string {
  return crypto
    .createHmac("sha256", getOrderTokenSecret())
    .update(`session:${payloadB64}`)
    .digest("base64url");
}

export function createSessionToken(user: { id: string; email: string }): string {
  const payload: SessionPayload = {
    uid: user.id,
    email: user.email.toLowerCase(),
    exp: Date.now() + SESSION_TTL_SECONDS * 1000,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = signSessionPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(
  token: string
): { userId: string; email: string } | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;
  if (!payloadB64 || !sig) return null;

  const expectedSig = signSessionPayload(payloadB64);
  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as SessionPayload;
    if (!parsed.uid || !parsed.email || typeof parsed.exp !== "number") {
      return null;
    }
    if (parsed.exp < Date.now()) {
      return null;
    }
    return { userId: parsed.uid, email: parsed.email };
  } catch {
    return null;
  }
}

export async function setSessionCookie(user: { id: string; email: string }): Promise<void> {
  const token = createSessionToken(user);
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE_NAME);
}

export async function getSessionUser(): Promise<SanitizedUser | null> {
  try {
    const store = await cookies();
    const rawToken = store.get(SESSION_COOKIE_NAME)?.value;
    if (!rawToken) return null;

    const claims = verifySessionToken(rawToken);
    if (!claims) return null;

    const repo = getStoreRepository();
    const user = await repo.getUserById(claims.userId);
    if (!user || user.email.toLowerCase() !== claims.email.toLowerCase()) {
      return null;
    }
    return sanitizeUser(user);
  } catch {
    return null;
  }
}
