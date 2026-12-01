import "server-only";
import { emailEnv, isProduction } from "./env";

export interface Mail {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  /** Resend de-duplicates sends with the same key for 24 hours. */
  idempotencyKey?: string;
}

export type MailResult = { ok: true; simulated?: boolean } | { ok: false; error: string };

/**
 * Sends through Resend's HTTP API (no SDK needed). Kept behind this one
 * function so the provider can be swapped without touching callers.
 *
 * Locally, without RESEND_API_KEY, the email is printed to the server
 * console instead, so the whole flow can be exercised offline.
 */
export async function sendMail(mail: Mail): Promise<MailResult> {
  const { resendApiKey, from } = emailEnv();

  if (!resendApiKey || !from) {
    if (isProduction) return { ok: false, error: "Email is not configured (RESEND_API_KEY / INQUIRY_FROM_EMAIL)." };
    console.info(
      `\n[email:dev] To: ${mail.to}${mail.replyTo ? ` · Reply-To: ${mail.replyTo}` : ""}\n[email:dev] Subject: ${mail.subject}\n${mail.text}\n[email:dev] ──────── end ────────\n`,
    );
    return { ok: true, simulated: true };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
        ...(mail.idempotencyKey ? { "Idempotency-Key": mail.idempotencyKey } : {}),
      },
      body: JSON.stringify({
        from,
        to: [mail.to],
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
        ...(mail.replyTo ? { reply_to: mail.replyTo } : {}),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      return { ok: false, error: `Resend ${res.status}: ${body.slice(0, 300)}` };
    }
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}
