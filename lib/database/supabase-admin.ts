import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { assertSupabaseServerConfig } from "@/lib/config/env";

let cachedAdminClient: SupabaseClient | null = null;
let cachedConfigKey = "";

/**
 * Server-only Supabase admin client using the service/secret key.
 * Must never be imported by client components.
 */
export function getSupabaseAdminClient(): SupabaseClient {
  if (typeof window !== "undefined") {
    throw new Error("Supabase admin client must never be instantiated in the browser.");
  }
  const cfg = assertSupabaseServerConfig();
  const key = `${cfg.url}::${cfg.secretKey}`;
  if (!cachedAdminClient || cachedConfigKey !== key) {
    cachedAdminClient = createClient(cfg.url, cfg.secretKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
    cachedConfigKey = key;
  }
  return cachedAdminClient;
}
