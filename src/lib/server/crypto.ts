import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { serverSecret } from "./env";

export function hmac(purpose: string, value: string) {
  return createHmac("sha256", serverSecret()).update(`${purpose}\u0000${value}`).digest("base64url");
}

export function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

export function randomToken(bytes = 18) {
  return randomBytes(bytes).toString("base64url");
}

// Crockford base32 without I, L, O, U: unambiguous when read aloud or retyped.
const REF_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

export function inquiryReference() {
  const bytes = randomBytes(6);
  let code = "";
  for (const b of bytes) code += REF_ALPHABET[b % REF_ALPHABET.length];
  return `NC-${code}`;
}

