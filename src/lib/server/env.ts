import "server-only";
import { site } from "@/content/site";

/**
 * The only place that reads server secrets from the environment.
 * See `.env.example` for what each variable is for.
 */

const isProd = process.env.NODE_ENV === "production";

export function supabaseEnv() {
  const url = process.env.SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  return url && secretKey ? { url, secretKey } : null;
}

export function emailEnv() {
  return {
    resendApiKey: process.env.RESEND_API_KEY || null,
    /** e.g. "Nikolaos Chantziaras <hello@your-domain.com>" — must be a verified Resend domain. */
    from: process.env.INQUIRY_FROM_EMAIL || null,
    /** Where new-request notifications go. Defaults to the public contact address. */
    notifyTo: process.env.INQUIRY_NOTIFY_EMAIL || site.email,
  };
}

let warned = false;

/**
 * Key for signing upload tickets and hashing visitor IPs for rate limiting.
 * Required in production; a fixed development value is used locally.
 */
export function serverSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (secret && secret.length >= 32) return secret;
  if (isProd) throw new Error("AUTH_SECRET is missing or shorter than 32 characters.");
  if (!warned) {
    warned = true;
    console.warn("[workshop] AUTH_SECRET is not set — using an insecure development secret.");
  }
  return "development-only-secret-do-not-use-in-production";
}

export const isProduction = isProd;
