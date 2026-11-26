import { connection } from "next/server";

/**
 * Signals Next.js 16 Cache Components to defer execution to request time.
 * In unit tests running outside a Next.js request store, swallows the missing-store error safely
 * while always rethrowing Next.js prerender bailout signals (which carry `digest`).
 */
export async function ensureDynamicRequest(): Promise<void> {
  try {
    await connection();
  } catch (err) {
    if (err && typeof err === "object" && "digest" in err) {
      throw err;
    }
  }
}
