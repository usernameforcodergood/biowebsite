"use server";

import { after } from "next/server";
import { site } from "@/content/site";
import { MIN_FILL_MS } from "@/lib/inquiries/options";
import type { UploadSlot } from "@/lib/inquiries/types";
import {
  type FieldErrors,
  type FileMeta,
  normalizeInquiry,
  validateFileSet,
  validateInquiry,
} from "@/lib/inquiries/validate";
import { hmac, inquiryReference, safeEqual } from "@/lib/server/crypto";
import { emailEnv } from "@/lib/server/env";
import {
  createInquiry,
  deliverInquiryEmails,
  emailInquiry,
  finalizeInquiry,
  isUuid,
  sendReceipt,
} from "@/lib/server/inquiries";
import { isRateLimited, recordRateLimitEvent } from "@/lib/server/rate-limit";
import { clientKey, userAgent } from "@/lib/server/request";
import { getSupabase } from "@/lib/server/supabase";

interface Accepted {
  ok: true;
  reference: string;
  /** These three are for files that still have to go to storage. */
  inquiryId: string;
  ticket: string;
  uploads: UploadSlot[];
  /** Names of files that could not be taken along. */
  missing: string[];
  /** Whether the visitor gets a confirmation by email. */
  receipt: boolean;
}

export type SubmitResult = Accepted | { ok: false; message: string; errors?: FieldErrors };

export type CompleteResult = { ok: true } | { ok: false; message: string };

const FALLBACK = `If it keeps happening, email me at ${site.email}.`;

function accepted(reference: string, details: Partial<Accepted> = {}): Accepted {
  const receipt = emailEnv().canWriteToVisitors;
  return { inquiryId: "", ticket: "", uploads: [], missing: [], receipt, ...details, ok: true, reference };
}

function normalizeFiles(raw: unknown): FileMeta[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 20).map((f) => ({
    name: typeof f?.name === "string" ? f.name : "",
    size: typeof f?.size === "number" ? f.size : 0,
  }));
}

function attachedFiles(raw: unknown): File[] {
  if (!(raw instanceof FormData)) return [];
  return raw.getAll("file").filter((f) => f instanceof File);
}

function countLinks(text: string) {
  return (text.match(/https?:\/\//gi) ?? []).length;
}

function sendEmailsLater(id: string) {
  after(async () => {
    try {
      await deliverInquiryEmails(id);
    } catch (error) {
      console.error("[workshop] email delivery crashed", error);
    }
  });
}

/**
 * Validates a request, checks it for spam and abuse, and passes it on.
 *
 * With a database it is stored first and emailed afterwards, and each file
 * gets a signed URL to go from the browser straight to private storage.
 * Without one, or when it doesn't answer, the request is emailed right away,
 * with the files that came along in `attached`.
 */
export async function submitInquiry(payload: unknown, attached?: unknown): Promise<SubmitResult> {
  const p = (payload && typeof payload === "object" ? payload : {}) as Record<string, unknown>;
  const input = normalizeInquiry(p.fields);
  const listed = normalizeFiles(p.files);
  const files = attachedFiles(attached);
  const hasDatabase = getSupabase() !== null;

  const errors = validateInquiry(input);
  const fileError = validateFileSet(listed, hasDatabase ? "storage" : "email") ?? validateFileSet(files, "email");
  if (fileError) errors.files = fileError;
  if (Object.keys(errors).length) return { ok: false, message: "Please check the highlighted fields.", errors };

  // Spam: a filled hidden field, an impossibly fast submission, or a wall of
  // links. Bots get a convincing success so they don't adapt; nothing is stored.
  const elapsed = Number(p.elapsedMs);
  const looksAutomated =
    (typeof p.website === "string" && p.website.trim() !== "") ||
    !Number.isFinite(elapsed) ||
    elapsed < MIN_FILL_MS ||
    countLinks(`${input.description} ${input.problem}`) > 10;
  if (looksAutomated) return accepted(inquiryReference());

  if (!hasDatabase && !emailEnv().canSend) {
    return { ok: false, message: `The request form isn't connected yet. Please email me at ${site.email} instead.` };
  }

  const key = await clientKey();
  const limited = await isRateLimited("inquiry", key, [
    { max: 5, windowSec: 3600 },
    { max: 10, windowSec: 86400 },
    { max: 100, windowSec: 86400, global: true },
  ]);
  if (limited) {
    return {
      ok: false,
      message: `You've sent several requests in a short time, so I've paused the form for now. Please try again later, or email me at ${site.email}.`,
    };
  }

  if (hasDatabase) {
    try {
      const created = await createInquiry(input, listed, { ipHash: key, userAgent: await userAgent() });
      await recordRateLimitEvent("inquiry", key);
      if (!created.uploads.length) sendEmailsLater(created.id);
      return accepted(created.reference, {
        inquiryId: created.id,
        ticket: hmac("finalize", created.id),
        uploads: created.uploads,
      });
    } catch (error) {
      console.error("[workshop] could not store the request, emailing it instead", error);
    }
  }

  try {
    // They come along with the request together, or not at all.
    const missing = files.length ? [] : listed;
    const inquiry = await emailInquiry(input, files, missing);
    after(async () => {
      await recordRateLimitEvent("inquiry", key);
      await sendReceipt(inquiry, files);
    });
    return accepted(inquiry.reference, { missing: missing.map((f) => f.name) });
  } catch (error) {
    console.error("[workshop] submit failed", error);
    return { ok: false, message: `Something went wrong on my side and your request wasn't sent. Please try again. ${FALLBACK}` };
  }
}

/**
 * Called once the browser has finished uploading files to storage. Confirms
 * which ones arrived, then sends the emails.
 */
export async function completeInquiry(payload: unknown): Promise<CompleteResult> {
  const p = (payload && typeof payload === "object" ? payload : {}) as Record<string, unknown>;
  const id = p.inquiryId;
  const ticket = p.ticket;
  if (!isUuid(id) || typeof ticket !== "string" || !safeEqual(ticket, hmac("finalize", id))) {
    return { ok: false, message: `This request couldn't be confirmed. ${FALLBACK}` };
  }
  try {
    const finalized = await finalizeInquiry(id);
    if (finalized) sendEmailsLater(id);
    return { ok: true };
  } catch (error) {
    console.error("[workshop] finalize failed", error);
    return { ok: false, message: `Your request was saved, but confirming the files failed. ${FALLBACK}` };
  }
}
