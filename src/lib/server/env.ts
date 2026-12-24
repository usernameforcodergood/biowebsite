import "server-only";
import { randomBytes } from "node:crypto";
import { site } from "@/content/site";

/**
 * The only place that reads server secrets from the environment.
 * See `.env.example` for what each variable is for.
 */

const isProd = process.env.NODE_ENV === "production";

const warned = new Set<string>();

function warnOnce(message: string) {
  if (warned.has(message)) return;
  warned.add(message);
  console.warn(`[workshop] ${message}`);
}

function authSecret() {
  const secret = process.env.AUTH_SECRET;
  return secret && secret.length >= 32 ? secret : null;
}

/**
 * The database is optional: without it, requests are only emailed. In
 * production it also needs AUTH_SECRET, which signs the upload tickets.
 */
export function supabaseEnv() {
  const url = process.env.SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secretKey) return null;
  if (isProd && !authSecret()) {
    warnOnce("AUTH_SECRET is missing or shorter than 32 characters, so the database is not used.");
    return null;
  }
  return { url, secretKey };
}

export function emailEnv() {
  const resendApiKey = process.env.RESEND_API_KEY || null;
  const ownAddress = process.env.INQUIRY_FROM_EMAIL || null;
  return {
    resendApiKey,
    /** In development, emails without a key are printed to the terminal instead. */
    canSend: Boolean(resendApiKey) || !isProd,
    /**
     * An address on a domain verified in Resend. Without one, Resend's shared
     * address is used, which only reaches the inbox the Resend account was made with.
     */
    from: ownAddress ?? "Portfolio form <onboarding@resend.dev>",
    /** So visitors only get a receipt once there is a domain to send it from. */
    canWriteToVisitors: Boolean(ownAddress),
    /** Where new requests arrive. Defaults to the public contact address. */
    notifyTo: process.env.INQUIRY_NOTIFY_EMAIL || site.email,
  };
}

let throwaway: string | null = null;

/** Key for signing upload tickets and hashing visitor IPs for rate limiting. */
export function serverSecret(): string {
  const secret = authSecret();
  if (secret) return secret;
  if (!isProd) {
    warnOnce("AUTH_SECRET is not set, using an insecure development secret.");
    return "development-only-secret-do-not-use-in-production";
  }
  // Only reached without the database. Nothing is stored or signed for later
  // then, so a value that lasts as long as this server instance is enough.
  return (throwaway ??= randomBytes(32).toString("base64url"));
}

export const isProduction = isProd;
