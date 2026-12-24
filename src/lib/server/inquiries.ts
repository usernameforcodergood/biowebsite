import "server-only";
import { randomUUID } from "node:crypto";
import type { FileNote, Inquiry, UploadSlot } from "@/lib/inquiries/types";
import { cleanText, contentTypeFor, type FileMeta, type InquiryInput, safeStorageName } from "@/lib/inquiries/validate";
import { inquiryReference, randomToken } from "./crypto";
import { sendMail } from "./email";
import { emailEnv } from "./env";
import { ownerNotification, visitorAcknowledgment } from "./inquiry-emails";
import { ATTACHMENTS_BUCKET, requireSupabase } from "./supabase";

/**
 * What happens to a project request. It always arrives by email; there is no
 * admin UI. With a database connected it is stored there first, and can be
 * browsed in the Supabase dashboard.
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
  };
}

const INQUIRY_COLUMNS =
  "id, reference, full_name, email, company, needs, project_title, description, problem, reference_links, budget, timeline, owner_notified_at, ack_sent_at";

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
  const { data: inquiry, error } = await db.from("inquiries").select("id, submitted_at").eq("id", id).maybeSingle();
  if (error) throw new Error(`Could not read inquiry: ${error.message}`);
  if (!inquiry || inquiry.submitted_at) return null;

  const { data: objects } = await db.storage.from(ATTACHMENTS_BUCKET).list(id, { limit: 100 });
  const present = new Set((objects ?? []).map((o) => `${id}/${o.name}`));

  const { data: attachments } = await db.from("inquiry_attachments").select("id, storage_path").eq("inquiry_id", id);
  const uploadedIds = (attachments ?? []).filter((a) => present.has(a.storage_path)).map((a) => a.id);
  const now = new Date().toISOString();
  if (uploadedIds.length) await db.from("inquiry_attachments").update({ uploaded_at: now }).in("id", uploadedIds);

  const { data: updated, error: updateError } = await db
    .from("inquiries")
    .update({ submitted_at: now })
    .eq("id", id)
    .is("submitted_at", null)
    .select("reference")
    .maybeSingle();
  if (updateError) throw new Error(`Could not finish inquiry: ${updateError.message}`);
  return updated ? { reference: updated.reference } : null;
}

/** Sends the emails for a stored request, and records the outcome. */
export async function deliverInquiryEmails(id: string) {
  const db = requireSupabase();
  const [{ data: row, error: readError }, { data: fileRows }] = await Promise.all([
    db.from("inquiries").select(INQUIRY_COLUMNS).eq("id", id).maybeSingle(),
    db.from("inquiry_attachments").select("storage_path, file_name, size_bytes, uploaded_at").eq("inquiry_id", id).order("created_at"),
  ]);
  if (readError) throw new Error(`Could not read inquiry ${id}: ${readError.message}`);
  if (!row) return;
  const inquiry = toInquiry(row);

  // Download links for the owner only; they force a download (never render inline).
  const storage = db.storage.from(ATTACHMENTS_BUCKET);
  const files = await Promise.all(
    (fileRows ?? []).map(async (f: Row): Promise<FileNote & { arrived: boolean }> => {
      const path = f.storage_path as string;
      const file = { fileName: f.file_name as string, sizeBytes: Number(f.size_bytes), arrived: Boolean(f.uploaded_at) };
      if (!file.arrived) return { ...file, note: "the upload did not finish" };
      const { data } = await storage.createSignedUrl(path, DOWNLOAD_LINK_SECONDS, { download: downloadName(file.fileName, path) });
      return data ? { ...file, url: data.signedUrl } : { ...file, note: "in Supabase Storage, but no link could be made" };
    }),
  );

  const { notifyTo, canWriteToVisitors } = emailEnv();
  const errors: string[] = [];
  const patch: Row = {};

  if (!row.owner_notified_at) {
    const owner = await sendMail({ ...ownerNotification(inquiry, files, { saved: true }), to: notifyTo });
    if (owner.ok) patch.owner_notified_at = new Date().toISOString();
    else errors.push(`owner: ${owner.error}`);
  }
  if (!row.ack_sent_at && canWriteToVisitors) {
    const arrived = files.filter((f) => f.arrived).map((f) => f.fileName);
    const ack = await sendMail(visitorAcknowledgment(inquiry, arrived, notifyTo));
    if (ack.ok) patch.ack_sent_at = new Date().toISOString();
    else errors.push(`visitor: ${ack.error}`);
  }
  patch.email_error = errors.length ? errors.join(" | ").slice(0, 1000) : null;

  const { error } = await db.from("inquiries").update(patch).eq("id", id);
  if (error) console.error("[inquiries] could not record email outcome", error.message);
  if (errors.length) console.error(`[inquiries] email delivery failed for ${inquiry.reference}:`, errors.join(" | "));
}

/** A visitor's file name, fit to show and to attach. */
const displayName = (name: string) => cleanText(name).replace(/[\\/]/g, "-").slice(0, 200) || "file";

/**
 * For when no database keeps the request: the email is then the only copy.
 * Throws if it could not be sent, so the visitor can be told.
 */
export async function emailInquiry(input: InquiryInput, files: File[], missing: FileMeta[]): Promise<Inquiry> {
  const inquiry: Inquiry = {
    id: randomUUID(),
    reference: inquiryReference(),
    fullName: input.fullName,
    email: input.email,
    company: input.company || null,
    needs: input.needs,
    projectTitle: input.projectTitle || null,
    description: input.description,
    problem: input.problem || null,
    referenceLinks: input.referenceLinks || null,
    budget: input.budget || null,
    timeline: input.timeline || null,
  };
  const notes: FileNote[] = [
    ...files.map((f) => ({ fileName: displayName(f.name), sizeBytes: f.size, note: "attached to this email" })),
    ...missing.map((f) => ({ fileName: displayName(f.name), sizeBytes: f.size, note: "did not arrive, please ask for it" })),
  ];
  const attachments = await Promise.all(
    files.map(async (f) => ({
      filename: displayName(f.name),
      content: Buffer.from(await f.arrayBuffer()).toString("base64"),
    })),
  );

  const sent = await sendMail({
    ...ownerNotification(inquiry, notes, { saved: false }),
    to: emailEnv().notifyTo,
    attachments,
  });
  if (!sent.ok) throw new Error(`Could not email inquiry: ${sent.error}`);
  return inquiry;
}

/** The visitor's confirmation for a request that was only emailed. */
export async function sendReceipt(inquiry: Inquiry, files: File[]) {
  const { notifyTo, canWriteToVisitors } = emailEnv();
  if (!canWriteToVisitors) return;
  const sent = await sendMail(visitorAcknowledgment(inquiry, files.map((f) => displayName(f.name)), notifyTo));
  if (!sent.ok) console.error(`[inquiries] receipt failed for ${inquiry.reference}:`, sent.error);
}
