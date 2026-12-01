import "server-only";
import { headers } from "next/headers";
import { hmac } from "./crypto";

/** A keyed hash of the caller's IP. The IP itself is never stored. */
export async function clientKey() {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || h.get("x-real-ip") || "unknown";
  return hmac("ip", ip);
}

export async function userAgent() {
  return ((await headers()).get("user-agent") ?? "").slice(0, 400);
}
