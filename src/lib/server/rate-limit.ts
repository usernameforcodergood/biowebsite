import "server-only";
import { getSupabase } from "./supabase";

/**
 * Sliding-window rate limits. With the database they hold across serverless
 * instances. Without it each instance counts for itself, which is looser, but
 * instances are reused between requests and Resend has a daily limit of its own.
 * Each rule allows `max` events per `windowSec`.
 */
export interface Rule {
  max: number;
  windowSec: number;
  /** Count every key in the bucket together (a global cap). */
  global?: boolean;
}

const KEEP_MS = 2 * 24 * 3600 * 1000;
let seenHere: { bucket: string; key: string; at: number }[] = [];

function isLimitedHere(bucket: string, key: string, rules: Rule[]) {
  const now = Date.now();
  seenHere = seenHere.filter((e) => now - e.at < KEEP_MS);
  return rules.some((rule) => {
    const counted = seenHere.filter(
      (e) => e.bucket === bucket && (rule.global || e.key === key) && now - e.at < rule.windowSec * 1000,
    );
    return counted.length >= rule.max;
  });
}

export async function isRateLimited(bucket: string, key: string, rules: Rule[]): Promise<boolean> {
  const db = getSupabase();
  if (!db) return isLimitedHere(bucket, key, rules);

  for (const rule of rules) {
    const since = new Date(Date.now() - rule.windowSec * 1000).toISOString();
    let query = db.from("rate_limit_events").select("id", { count: "exact", head: true }).eq("bucket", bucket).gte("created_at", since);
    if (!rule.global) query = query.eq("key_hash", key);
    // One try only: a visitor is waiting for this answer.
    const { count, error } = await query.retry(false);
    if (error) {
      console.error("[rate-limit] count failed", error.message);
      return isLimitedHere(bucket, key, rules);
    }
    if ((count ?? 0) >= rule.max) return true;
  }
  return false;
}

export async function recordRateLimitEvent(bucket: string, key: string) {
  seenHere.push({ bucket, key, at: Date.now() });
  const db = getSupabase();
  if (!db) return;
  const { error } = await db.from("rate_limit_events").insert({ bucket, key_hash: key });
  if (error) console.error("[rate-limit] insert failed", error.message);

  // Opportunistic cleanup: nothing older than two days is ever counted.
  if (Math.random() < 0.05) {
    const cutoff = new Date(Date.now() - KEEP_MS).toISOString();
    await db.from("rate_limit_events").delete().lt("created_at", cutoff);
  }
}
