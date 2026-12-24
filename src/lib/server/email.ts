import "server-only";
import { emailEnv, isProduction } from "./env";

export interface Mail {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  /** Files that travel in the email itself, as base64. */
  attachments?: { filename: string; content: string }[];
  /** Resend ignores a second send with the same key for 24 hours, so trying again is safe. */
  idempotencyKey: string;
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

  if (!resendApiKey) {
    if (isProduction) return { ok: false, error: "Email is not configured (RESEND_API_KEY)." };
    const files = mail.attachments?.map((a) => a.filename).join(", ");
    console.info(
      `\n[email:dev] To: ${mail.to}${mail.replyTo ? ` · Reply-To: ${mail.replyTo}` : ""}\n[email:dev] Subject: ${mail.subject}${files ? `\n[email:dev] Attached: ${files}` : ""}\n${mail.text}\n[email:dev] ──────── end ────────\n`,
    );
    return { ok: true, simulated: true };
  }

  const request = {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": mail.idempotencyKey,
    },
    body: JSON.stringify({
      from,
      to: [mail.to],
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
      ...(mail.replyTo ? { reply_to: mail.replyTo } : {}),
      ...(mail.attachments?.length ? { attachments: mail.attachments } : {}),
    }),
  };

  // Once more if Resend was busy or out of reach. A refusal stays a refusal.
  const first = await post(request);
  if (first.ok || !first.temporary) return first;
  await new Promise((resolve) => setTimeout(resolve, 800));
  return post(request);
}

async function post(request: RequestInit): Promise<MailResult & { temporary?: boolean }> {
  try {
    const res = await fetch("https://api.resend.com/emails", { ...request, signal: AbortSignal.timeout(10_000) });
    if (res.ok) return { ok: true };
    const body = await res.text().catch(() => "");
    return {
      ok: false,
      error: `Resend ${res.status}: ${body.slice(0, 300)}`,
      temporary: res.status === 429 || res.status >= 500,
    };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error), temporary: true };
  }
}
