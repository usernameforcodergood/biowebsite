import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { supabaseEnv } from "./env";

export const ATTACHMENTS_BUCKET = "inquiry-attachments";

let client: SupabaseClient | null = null;

/**
 * Server-only Supabase client using the secret key. It bypasses row level
 * security, so it must never be imported into a Client Component — the
 * "server-only" import above makes that a build error.
 * Returns null when the project isn't configured yet.
 */
export function getSupabase(): SupabaseClient | null {
  if (client) return client;
  const env = supabaseEnv();
  if (!env) return null;
  client = createClient(env.url, env.secretKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    // A database that doesn't answer must not keep a visitor waiting: the
    // request can still be emailed.
    global: { fetch: (input, init) => fetch(input, { ...init, signal: init?.signal ?? AbortSignal.timeout(5_000) }) },
  });
  return client;
}

export class NotConfiguredError extends Error {
  constructor() {
    super("Supabase is not configured (SUPABASE_URL / SUPABASE_SECRET_KEY).");
  }
}

export function requireSupabase(): SupabaseClient {
  const db = getSupabase();
  if (!db) throw new NotConfiguredError();
  return db;
}
