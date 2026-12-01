import "server-only";
import { getSupabase } from "./supabase";

/**
 * Sliding-window rate limits backed by the database, so they hold across
 * serverless instances. Each rule allows `max` events per `windowSec`.
 */
export interface Rule {
  max: number;
  windowSec: number;
  /** Count every key in the bucket together (a global cap). */
  global?: boolean;
}

export async function isRateLimited(bucket: string, key: string, rules: Rule[]): Promise<boolean> {
  const db = getSupabase();
  if (!db) return false;

  for (const rule of rules) {
    const since = new Date(Date.now() - rule.windowSec * 1000).toISOString();
    let query = db.from("rate_limit_events").select("id", { count: "exact", head: true }).eq("bucket", bucket).gte("created_at", since);
    if (!rule.global) query = query.eq("key_hash", key);
    const { count, error } = await query;
    if (error) {
      // Fail open: a rate-limit outage shouldn't block real people.
      console.error("[rate-limit] count failed", error.message);
      return false;
    }
    if ((count ?? 0) >= rule.max) return true;
  }
  return false;
}

export async function recordRateLimitEvent(bucket: string, key: string) {
  const db = getSupabase();
  if (!db) return;
  const { error } = await db.from("rate_limit_events").insert({ bucket, key_hash: key });
  if (error) console.error("[rate-limit] insert failed", error.message);

  // Opportunistic cleanup: nothing older than two days is ever counted.
  if (Math.random() < 0.05) {
    const cutoff = new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString();
    await db.from("rate_limit_events").delete().lt("created_at", cutoff);
  }
}
