import { getPaymentEnvironment, getSupabaseServerConfig } from "@/lib/config/env";
import { LocalSandboxStore } from "./local-sandbox-store";
import { SupabaseStore } from "./supabase-store";
import type { StoreRepository } from "./types";

export * from "./types";
export {
  expireLocalSandboxReservationsNow,
  resetLocalSandboxState,
  setLocalSandboxSkuStock,
} from "./local-sandbox-store";

const supabaseStore = new SupabaseStore();
const localSandboxStore = new LocalSandboxStore();

/**
 * Returns the active database repository.
 * Uses Supabase PostgreSQL whenever configured; in non-production / sandbox testing
 * without Supabase credentials, falls back cleanly to LocalSandboxStore.
 * In live production mode without Supabase credentials, throws explicitly rather than faking persistence.
 */
export function getStoreRepository(): StoreRepository {
  const supabase = getSupabaseServerConfig();
  if (supabase.isConfigured) {
    return supabaseStore;
  }

  if (process.env.NODE_ENV === "production" && getPaymentEnvironment() === "production") {
    throw new Error(
      "Database not configured for production: set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY."
    );
  }

  return localSandboxStore;
}
