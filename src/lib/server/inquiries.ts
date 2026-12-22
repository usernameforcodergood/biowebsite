import "server-only";
import type { Inquiry, InquiryAttachment, UploadSlot } from "@/lib/inquiries/types";
import { cleanText, contentTypeFor, type FileMeta, type InquiryInput, safeStorageName } from "@/lib/inquiries/validate";
import { inquiryReference, randomToken } from "./crypto";
import { sendMail } from "./email";
import { emailEnv } from "./env";
import { ownerNotification, visitorAcknowledgment } from "./inquiry-emails";
import { ATTACHMENTS_BUCKET, requireSupabase } from "./supabase";

/**
 * Data access for project inquiries submitted from the homepage. There is no
 * admin UI: requests arrive by email (with download links for attachments)
 * and can be browsed in the Supabase dashboard.
 */

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (v: unknown): v is string => typeof v === "string" && UUID_RE.test(v);

/** How long the attachment links in the notification email stay valid. */
const DOWNLOAD_LINK_SECONDS = 30 * 24 * 60 * 60;

/**
 * Storage encodes the download name twice, so anything outside ASCII (an en
 * dash, Greek letters) would save as "%E2%80%93". Keep the name readable in
 * ASCII, and fall back to the stored name when nothing readable is left.
 */
function downloadName(fileName: string, storagePath: string) {
  const ascii = fileName
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\x20-\x7E]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^[-\s]+|[-\s]+(?=\.[a-z0-9]+$)/gi, "")
    .trim();
  return /[a-z0-9]/i.test(ascii.replace(/\.[a-z0-9]+$/i, "")) ? ascii : storagePath.split("/").pop()!;
}

type Row = Record<string, unknown>;

function toInquiry(r: Row): Inquiry {
  return {
    id: r.id as string,
    reference: r.reference as string,
    createdAt: r.created_at as string,
    fullName: r.full_name as string,
    email: r.email as string,
    company: (r.company as string | null) ?? null,
    needs: (r.needs as string[]) ?? [],
    projectTitle: (r.project_title as string | null) ?? null,
    description: r.description as string,
    problem: (r.problem as string | null) ?? null,
    referenceLinks: (r.reference_links as string | null) ?? null,
    budget: (r.budget as string | null) ?? null,
    timeline: (r.timeline as string | null) ?? null,
    ownerNotifiedAt: (r.owner_notified_at as string | null) ?? null,
    ackSentAt: (r.ack_sent_at as string | null) ?? null,
  };
}

const INQUIRY_COLUMNS =
  "id, reference, created_at, full_name, email, company, needs, project_title, description, problem, reference_links, budget, timeline, owner_notified_at, ack_sent_at";

export interface CreatedInquiry {
  id: string;
  reference: string;
  uploads: UploadSlot[];
}

export async function createInquiry(
  input: InquiryInput,
  files: FileMeta[],
  meta: { ipHash: string; userAgent: string },
): Promise<CreatedInquiry> {
  const db = requireSupabase();
  const row = {
    full_name: input.fullName,
    email: input.email,
    company: input.company || null,
    needs: input.needs,
    project_title: input.projectTitle || null,
    description: input.description,
    problem: input.problem || null,
    reference_links: input.referenceLinks || null,
    budget: input.budget || null,
    timeline: input.timeline || null,
    submitted_at: files.length ? null : new Date().toISOString(),
    ip_hash: meta.ipHash,
    user_agent: meta.userAgent || null,
  };

  // A reference collision is astronomically unlikely, but retry anyway.
  let created: { id: string; reference: string } | null = null;
  for (let attempt = 0; attempt < 3 && !created; attempt++) {
    const { data, error } = await db
      .from("inquiries")
      .insert({ ...row, reference: inquiryReference() })
      .select("id, reference")
      .single();
    if (!error) created = data;
    else if (error.code !== "23505") throw new Error(`Could not store inquiry: ${error.message}`);
  }
  if (!created) throw new Error("Could not allocate an inquiry reference.");

  if (!files.length) return { ...created, uploads: [] };

  try {
    const attachments = files.map((f) => ({
      inquiry_id: created.id,
      storage_path: `${created.id}/${randomToken(6)}-${safeStorageName(f.name)}`,
      file_name: cleanText(f.name).slice(0, 200) || "file",
      content_type: contentTypeFor(f.name)!,
      size_bytes: f.size,
    }));
    const { error } = await db.from("inquiry_attachments").insert(attachments);
    if (error) throw new Error(error.message);

    const storage = db.storage.from(ATTACHMENTS_BUCKET);
    const uploads = await Promise.all(
      attachments.map(async (a, index) => {
        const { data, error: signError } = await storage.createSignedUploadUrl(a.storage_path);
        if (signError || !data) throw new Error(signError?.message ?? "No upload URL");
        return { index, signedUrl: data.signedUrl, contentType: a.content_type };
      }),
    );
    return { ...created, uploads };
  } catch (error) {
    // Roll back so the visitor can simply try again.
    await db.from("inquiries").delete().eq("id", created.id);
    throw new Error(`Could not prepare attachments: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Second step of a submission with attachments: confirms which files really
 * reached storage and marks the inquiry as submitted. Safe to call twice —
 * only the first call returns the inquiry (and so triggers the emails).
 */
export async function finalizeInquiry(id: string): Promise<{ reference: string } | null> {
  const db = requireSupabase();
  const { data: inquiry } = await db.from("inquiries").select("id, submitted_at").eq("id", id).maybeSingle();
  if (!inquiry || inquiry.submitted_at) return null;

  const { data: objects } = await db.storage.from(ATTACHMENTS_BUCKET).list(id, { limit: 100 });
  const present = new Set((objects ?? []).map((o) => `${id}/${o.name}`));

  const { data: attachments } = await db.from("inquiry_attachments").select("id, storage_path").eq("inquiry_id", id);
  const uploadedIds = (attachments ?? []).filter((a) => present.has(a.storage_path)).map((a) => a.id);
  const now = new Date().toISOString();
  if (uploadedIds.length) await db.from("inquiry_attachments").update({ uploaded_at: now }).in("id", uploadedIds);

  const { data: updated } = await db
    .from("inquiries")
    .update({ submitted_at: now })
    .eq("id", id)
    .is("submitted_at", null)
    .select("reference")
    .maybeSingle();
  return updated ? { reference: updated.reference } : null;
}

/** Sends the owner notification and the visitor acknowledgment, and records the outcome. */
export async function deliverInquiryEmails(id: string) {
  const db = requireSupabase();
  const [{ data: row }, { data: fileRows }] = await Promise.all([
    db.from("inquiries").select(INQUIRY_COLUMNS).eq("id", id).maybeSingle(),
    db.from("inquiry_attachments").select("id, storage_path, file_name, size_bytes, uploaded_at").eq("inquiry_id", id).order("created_at"),
  ]);
  if (!row) return;
  const inquiry = toInquiry(row);
  const files: InquiryAttachment[] = (fileRows ?? []).map((f: Row) => ({
    id: f.id as string,
    storagePath: f.storage_path as string,
    fileName: f.file_name as string,
    sizeBytes: Number(f.size_bytes),
    uploadedAt: (f.uploaded_at as string | null) ?? null,
  }));

  // Download links for the owner only; they force a download (never render inline).
  const storage = db.storage.from(ATTACHMENTS_BUCKET);
  const ownerFiles = await Promise.all(
    files.map(async (f) => {
      if (!f.uploadedAt) return f;
      const { data } = await storage.createSignedUrl(f.storagePath, DOWNLOAD_LINK_SECONDS, {
        download: downloadName(f.fileName, f.storagePath),
      });
      return { ...f, downloadUrl: data?.signedUrl };
    }),
  );

  const { notifyTo } = emailEnv();
  const errors: string[] = [];
  const patch: Row = {};

  if (!inquiry.ownerNotifiedAt) {
    const owner = await sendMail({ ...ownerNotification(inquiry, ownerFiles), to: notifyTo });
    if (owner.ok) patch.owner_notified_at = new Date().toISOString();
    else errors.push(`owner: ${owner.error}`);
  }
  if (!inquiry.ackSentAt) {
    const ack = await sendMail(visitorAcknowledgment(inquiry, files, notifyTo));
    if (ack.ok) patch.ack_sent_at = new Date().toISOString();
    else errors.push(`visitor: ${ack.error}`);
  }
  patch.email_error = errors.length ? errors.join(" | ").slice(0, 1000) : null;

  const { error } = await db.from("inquiries").update(patch).eq("id", id);
  if (error) console.error("[inquiries] could not record email outcome", error.message);
  if (errors.length) console.error(`[inquiries] email delivery failed for ${inquiry.reference}:`, errors.join(" | "));
}
