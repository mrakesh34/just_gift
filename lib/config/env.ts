import { z } from "zod";

export type PaymentEnvironment = "sandbox" | "production";
export type OnlineGatewayName = "cashfree" | "razorpay";

const paymentEnvSchema = z.enum(["sandbox", "production"]);

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (raw) return raw.replace(/\/+$/, "");

  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) {
    return `https://${vercelProd.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }

  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    return `https://${vercelUrl.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }

  return "http://localhost:3000";
}

export function getPaymentEnvironment(): PaymentEnvironment {
  const raw = (process.env.PAYMENT_ENV ?? "sandbox").trim().toLowerCase();
  const parsed = paymentEnvSchema.safeParse(raw);
  if (!parsed.success) {
    throw new Error(
      `Invalid PAYMENT_ENV "${raw}". Expected "sandbox" or "production".`
    );
  }
  return parsed.data;
}

export function getSupabasePublicConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "";
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    "";
  return { url, publishableKey };
}

export function getSupabaseServerConfig() {
  const { url, publishableKey } = getSupabasePublicConfig();
  const secretKey =
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    "";

  return {
    url,
    publishableKey,
    secretKey,
    isConfigured: Boolean(url && secretKey),
  };
}

export function assertSupabaseServerConfig() {
  const cfg = getSupabaseServerConfig();
  if (!cfg.isConfigured) {
    throw new Error(
      "Supabase server configuration is incomplete. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY)."
    );
  }
  if (cfg.secretKey.startsWith("sb_publishable_")) {
    throw new Error(
      "SUPABASE_SECRET_KEY contains a publishable key (sb_publishable_*). Replace it with your server secret key (sb_secret_*)."
    );
  }
  return cfg;
}

export interface CashfreeServerConfig {
  appId: string;
  secretKey: string;
  webhookSecret: string;
  apiVersion: string;
  env: PaymentEnvironment;
  baseUrl: string;
  isConfigured: boolean;
}

export function getCashfreeServerConfig(): CashfreeServerConfig {
  const globalEnv = getPaymentEnvironment();
  const rawCashfreeEnv = (process.env.CASHFREE_ENV ?? globalEnv).trim().toLowerCase();
  const parsedEnv = paymentEnvSchema.safeParse(rawCashfreeEnv);
  if (!parsedEnv.success) {
    throw new Error(
      `Invalid CASHFREE_ENV "${rawCashfreeEnv}". Expected "sandbox" or "production".`
    );
  }

  // Strictly prevent silent fallback between sandbox and production environments
  if (parsedEnv.data !== globalEnv) {
    throw new Error(
      `Payment environment mismatch: PAYMENT_ENV is "${globalEnv}" while CASHFREE_ENV is "${parsedEnv.data}". Both must match.`
    );
  }

  const appId = process.env.CASHFREE_APP_ID?.trim() || "";
  const secretKey = process.env.CASHFREE_SECRET_KEY?.trim() || "";
  const webhookSecret =
    process.env.CASHFREE_WEBHOOK_SECRET?.trim() || secretKey;
  const apiVersion =
    process.env.CASHFREE_API_VERSION?.trim() || "2025-01-01";
  const baseUrl =
    parsedEnv.data === "production"
      ? "https://api.cashfree.com/pg"
      : "https://sandbox.cashfree.com/pg";

  const isConfigured = Boolean(appId && secretKey);

  return {
    appId,
    secretKey,
    webhookSecret,
    apiVersion,
    env: parsedEnv.data,
    baseUrl,
    isConfigured,
  };
}

export interface RazorpayServerConfig {
  keyId: string;
  keySecret: string;
  webhookSecret: string;
  env: PaymentEnvironment;
  isConfigured: boolean;
}

export function getRazorpayServerConfig(): RazorpayServerConfig {
  const globalEnv = getPaymentEnvironment();
  const keyId =
    process.env.RAZORPAY_KEY_ID?.trim() ||
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim() ||
    "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || "";
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim() || "";

  const explicitEnv = process.env.RAZORPAY_ENV?.trim().toLowerCase();
  let env: PaymentEnvironment = globalEnv;

  if (explicitEnv) {
    const parsed = paymentEnvSchema.safeParse(explicitEnv);
    if (!parsed.success) {
      throw new Error(
        `Invalid RAZORPAY_ENV "${explicitEnv}". Expected "sandbox" or "production".`
      );
    }
    env = parsed.data;
    if (keyId) {
      if (env === "production" && keyId.startsWith("rzp_test_")) {
        throw new Error(
          "Razorpay configuration mismatch: test key (rzp_test_*) cannot be used when RAZORPAY_ENV=production."
        );
      }
      if (env === "sandbox" && keyId.startsWith("rzp_live_")) {
        throw new Error(
          "Razorpay configuration mismatch: live key (rzp_live_*) cannot be used when RAZORPAY_ENV=sandbox."
        );
      }
    }
  } else if (keyId.startsWith("rzp_test_")) {
    env = "sandbox";
  } else if (keyId.startsWith("rzp_live_")) {
    env = "production";
  }

  return {
    keyId,
    keySecret,
    webhookSecret,
    env,
    isConfigured: Boolean(keyId && keySecret),
  };
}

export function getBrevoConfig() {
  const apiKey = process.env.BREVO_API_KEY?.trim() || "";
  const from =
    process.env.EMAIL_FROM?.trim() ||
    "Krishiv Enterprise <djdahibara@gmail.com>";
  return {
    apiKey,
    from,
    isConfigured: Boolean(apiKey),
  };
}

export function getActiveOnlineGateway(): OnlineGatewayName {
  const explicit = process.env.ONLINE_PAYMENT_GATEWAY?.trim().toLowerCase();
  if (explicit === "cashfree" || explicit === "razorpay") {
    return explicit;
  }
  if (explicit && explicit !== "") {
    throw new Error(
      `Invalid ONLINE_PAYMENT_GATEWAY "${explicit}". Expected "razorpay" or "cashfree".`
    );
  }

  const razorpay = getRazorpayServerConfig();
  const cashfree = getCashfreeServerConfig();
  if (razorpay.isConfigured && !cashfree.isConfigured) return "razorpay";
  if (cashfree.isConfigured && !razorpay.isConfigured) return "cashfree";
  return "razorpay";
}

export function isCodEnabled(): boolean {
  return process.env.COD_ENABLED?.trim().toLowerCase() !== "false";
}

export function getOrderTokenSecret(): string {
  const configured = process.env.ORDER_TOKEN_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  if (process.env.NODE_ENV === "production" && getPaymentEnvironment() === "production") {
    throw new Error(
      "ORDER_TOKEN_SECRET must be configured with at least 16 characters in production."
    );
  }
  return "dev-sandbox-order-token-secret-not-for-live-prod";
}

export function isSandboxSimulationAllowed(providerConfigured: boolean): boolean {
  if (providerConfigured) return false;
  return getPaymentEnvironment() === "sandbox";
}

export function getEnvironmentReadiness() {
  const paymentEnv = getPaymentEnvironment();
  const supabase = getSupabaseServerConfig();
  const cashfree = getCashfreeServerConfig();
  const razorpay = getRazorpayServerConfig();
  const activeOnlineGateway = getActiveOnlineGateway();
  const activeGatewayConfigured =
    activeOnlineGateway === "cashfree"
      ? cashfree.isConfigured
      : razorpay.isConfigured;
  const brevo = getBrevoConfig();

  return {
    paymentEnv,
    databaseMode: supabase.isConfigured ? ("supabase" as const) : ("local-sandbox" as const),
    supabaseConfigured: supabase.isConfigured,
    activeOnlineGateway,
    onlinePaymentConfigured: cashfree.isConfigured || razorpay.isConfigured || activeGatewayConfigured,
    onlinePaymentSandboxSimulation: isSandboxSimulationAllowed(activeGatewayConfigured),
    codEnabled: isCodEnabled(),
    cashfreeConfigured: cashfree.isConfigured,
    cashfreeEnv: cashfree.env,
    cashfreeSandboxSimulation: isSandboxSimulationAllowed(cashfree.isConfigured),
    razorpayConfigured: razorpay.isConfigured,
    razorpayEnv: razorpay.env,
    razorpaySandboxSimulation: isSandboxSimulationAllowed(razorpay.isConfigured),
    emailProvider: "brevo" as const,
    brevoConfigured: brevo.isConfigured,
  };
}
