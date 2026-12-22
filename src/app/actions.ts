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
import { createInquiry, deliverInquiryEmails, finalizeInquiry, isUuid } from "@/lib/server/inquiries";
import { isRateLimited, recordRateLimitEvent } from "@/lib/server/rate-limit";
import { clientKey, userAgent } from "@/lib/server/request";
import { getSupabase } from "@/lib/server/supabase";

export type SubmitResult =
  | { ok: true; reference: string; inquiryId: string; ticket: string; uploads: UploadSlot[] }
  | { ok: false; message: string; errors?: FieldErrors };

export type CompleteResult = { ok: true } | { ok: false; message: string };

const FALLBACK = `If it keeps happening, email me at ${site.email}.`;

function normalizeFiles(raw: unknown): FileMeta[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 20).map((f) => ({
    name: typeof f?.name === "string" ? f.name : "",
    size: typeof f?.size === "number" ? f.size : 0,
  }));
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
 * Step 1: validate, check for spam and abuse, store the request, and hand
 * back one signed upload URL per attachment. Files go from the browser
 * straight to private storage, so they never pass through this function.
 */
export async function submitInquiry(payload: unknown): Promise<SubmitResult> {
  const p = (payload && typeof payload === "object" ? payload : {}) as Record<string, unknown>;
  const input = normalizeInquiry(p.fields);
  const files = normalizeFiles(p.files);

  const errors = validateInquiry(input);
  const fileError = validateFileSet(files);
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
  if (looksAutomated) return { ok: true, reference: inquiryReference(), inquiryId: "", ticket: "", uploads: [] };

  if (!getSupabase()) {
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
      message: `You've sent several requests in a short time, so I've paused the form for now. Please try again later — or email me at ${site.email}.`,
    };
  }

  try {
    const created = await createInquiry(input, files, { ipHash: key, userAgent: await userAgent() });
    await recordRateLimitEvent("inquiry", key);
    if (!created.uploads.length) sendEmailsLater(created.id);
    return {
      ok: true,
      reference: created.reference,
      inquiryId: created.id,
      ticket: hmac("finalize", created.id),
      uploads: created.uploads,
    };
  } catch (error) {
    console.error("[workshop] submit failed", error);
    return { ok: false, message: `Something went wrong on my side while saving your request. Please try again. ${FALLBACK}` };
  }
}

/**
 * Step 2 (only when there are attachments): called once the browser has
 * finished uploading. Confirms which files arrived, then sends the emails.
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
