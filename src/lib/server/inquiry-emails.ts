import "server-only";
import { site } from "@/content/site";
import { budgetLabel, formatBytes, needLabel, timelineLabel } from "@/lib/inquiries/options";
import type { FileNote, Inquiry } from "@/lib/inquiries/types";
import type { Mail } from "./email";

/*
 * Plain, table-free HTML with inline styles: renders in every mail client,
 * and every value that came from a visitor is escaped.
 */

function esc(value: string) {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

const paragraphs = (value: string) =>
  esc(value)
    .split(/\n{2,}/)
    .map((p) => `<p style="margin:0 0 12px">${p.replace(/\n/g, "<br>")}</p>`)
    .join("");

const INK = "#151613";
const MUTE = "#6b6d64";
const LINE = "#d8d3c6";

function layout(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#f3f0e8;padding:24px 12px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,Arial,sans-serif;color:${INK};font-size:15px;line-height:1.55">
<div style="max-width:600px;margin:0 auto;background:#fbfaf6;border:1px solid ${LINE};border-radius:16px;padding:32px 28px">
<p style="margin:0 0 20px;font-family:ui-monospace,Menlo,monospace;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:${MUTE}">${esc(title)}</p>
${body}
</div>
<p style="max-width:600px;margin:16px auto 0;font-size:12px;color:${MUTE};text-align:center">${esc(site.name)} · ${esc(site.location)}</p>
</body></html>`;
}

function row(label: string, value: string | null | undefined, { html = false } = {}) {
  if (!value) return "";
  return `<div style="padding:12px 0;border-top:1px solid ${LINE}">
<div style="font-family:ui-monospace,Menlo,monospace;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:${MUTE};margin-bottom:4px">${esc(label)}</div>
<div>${html ? value : esc(value)}</div></div>`;
}

const needsText = (inquiry: Inquiry) => inquiry.needs.map(needLabel).join(", ");

/** To Nikolaos: everything that was submitted. `saved` says whether the database has it too. */
export function ownerNotification(inquiry: Inquiry, files: FileNote[], { saved }: { saved: boolean }): Mail {
  const headline = inquiry.projectTitle || `${inquiry.fullName}'s project`;
  const describe = (f: FileNote) => `${f.fileName} (${formatBytes(f.sizeBytes)})${f.note ? `: ${f.note}` : ""}`;
  const fileHtml = files.map((f) =>
    f.url
      ? `<a href="${esc(f.url)}" style="color:${INK}">${esc(f.fileName)}</a> <span style="color:${MUTE}">(${formatBytes(f.sizeBytes)})</span>`
      : esc(describe(f)),
  );
  const fileText = files.map((f) => (f.url ? `${describe(f)}\n  ${f.url}` : describe(f)));
  const linked = files.some((f) => f.url);

  const html = layout(
    `New project request · ${inquiry.reference}`,
    `<h1 style="margin:0 0 6px;font-family:Georgia,'Times New Roman',serif;font-weight:400;font-size:28px;line-height:1.15">${esc(headline)}</h1>
<p style="margin:0 0 20px;color:${MUTE}">From ${esc(inquiry.fullName)}${inquiry.company ? ` · ${esc(inquiry.company)}` : ""} · <a href="mailto:${esc(inquiry.email)}" style="color:${INK}">${esc(inquiry.email)}</a></p>
${row("Needs", needsText(inquiry))}
${row("Description", paragraphs(inquiry.description), { html: true })}
${row("Problem to solve", inquiry.problem ? paragraphs(inquiry.problem) : null, { html: true })}
${row("References & inspiration", inquiry.referenceLinks ? paragraphs(inquiry.referenceLinks) : null, { html: true })}
${row("Budget", inquiry.budget ? budgetLabel(inquiry.budget) : "Not given")}
${row("Timeline", inquiry.timeline ? timelineLabel(inquiry.timeline) : "Not given")}
${row("Attachments", fileHtml.length ? `${fileHtml.join("<br>")}${linked ? `<div style="margin-top:6px;font-size:12px;color:${MUTE}">Download links work for 30 days. The files stay in Supabase Storage afterwards.</div>` : ""}` : null, { html: true })}
<p style="margin:24px 0 0;font-size:13px;color:${MUTE}">Reply to this email to answer ${esc(inquiry.fullName)} directly. Reference ${esc(inquiry.reference)} · ${saved ? "stored in the Supabase table <em>inquiries</em>" : "this email is the only copy"}.</p>`,
  );

  const text = [
    `New project request ${inquiry.reference}`,
    ``,
    `${headline}`,
    `From: ${inquiry.fullName}${inquiry.company ? ` (${inquiry.company})` : ""} <${inquiry.email}>`,
    `Needs: ${needsText(inquiry)}`,
    ``,
    `Description:`,
    inquiry.description,
    ...(inquiry.problem ? [``, `Problem to solve:`, inquiry.problem] : []),
    ...(inquiry.referenceLinks ? [``, `References & inspiration:`, inquiry.referenceLinks] : []),
    ``,
    `Budget: ${inquiry.budget ? budgetLabel(inquiry.budget) : "Not given"}`,
    `Timeline: ${inquiry.timeline ? timelineLabel(inquiry.timeline) : "Not given"}`,
    ...(fileText.length ? [``, `Attachments${linked ? " (links work for 30 days)" : ""}:`, ...fileText.map((l) => `- ${l}`)] : []),
    ``,
    `Reply to this email to answer ${inquiry.fullName} directly.`,
    ...(saved ? [] : [`This email is the only copy.`]),
  ].join("\n");

  return {
    to: "", // filled in by the caller from the environment
    subject: `New project request: ${headline} [${inquiry.reference}]`,
    html,
    text,
    replyTo: inquiry.email,
    idempotencyKey: `inquiry-owner-${inquiry.id}`,
  };
}

/** To the visitor: a personal confirmation with a summary of what they sent. */
export function visitorAcknowledgment(inquiry: Inquiry, fileNames: string[], replyTo: string): Mail {
  const firstName = inquiry.fullName.split(" ")[0];
  const excerpt = inquiry.description.length > 600 ? `${inquiry.description.slice(0, 600).trimEnd()}…` : inquiry.description;

  const html = layout(
    `Request received · ${inquiry.reference}`,
    `<h1 style="margin:0 0 16px;font-family:Georgia,'Times New Roman',serif;font-weight:400;font-size:28px;line-height:1.15">Thank you, ${esc(firstName)}.</h1>
<p style="margin:0 0 12px">Your project request has reached me. I read every request myself, and I'll reply to this address with my thoughts and a few questions.</p>
<p style="margin:0 0 20px">If you think of anything else in the meantime — a link, a sketch, a detail — just reply to this email.</p>
${row("Reference", inquiry.reference)}
${row("Project", inquiry.projectTitle)}
${row("You need", needsText(inquiry))}
${row("Your description", paragraphs(excerpt), { html: true })}
${row("Budget", inquiry.budget ? budgetLabel(inquiry.budget) : null)}
${row("Timeline", inquiry.timeline ? timelineLabel(inquiry.timeline) : null)}
${row("Files", fileNames.length ? fileNames.map(esc).join("<br>") : null, { html: true })}
<p style="margin:24px 0 0">Talk soon,<br>${esc(site.firstName)}</p>`,
  );

  const text = [
    `Thank you, ${firstName}.`,
    ``,
    `Your project request has reached me. I read every request myself, and I'll reply to this address with my thoughts and a few questions.`,
    `If you think of anything else in the meantime, just reply to this email.`,
    ``,
    `Reference: ${inquiry.reference}`,
    ...(inquiry.projectTitle ? [`Project: ${inquiry.projectTitle}`] : []),
    `You need: ${needsText(inquiry)}`,
    ``,
    excerpt,
    ``,
    `Talk soon,`,
    site.firstName,
  ].join("\n");

  return {
    to: inquiry.email,
    subject: `I've received your project request (${inquiry.reference})`,
    html,
    text,
    replyTo,
    idempotencyKey: `inquiry-ack-${inquiry.id}`,
  };
}
