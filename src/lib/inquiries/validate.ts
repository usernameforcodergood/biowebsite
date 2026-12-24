import {
  type Budget,
  FILE_LIMITS,
  FILE_RULES,
  type FileRoute,
  formatBytes,
  isBudget,
  isNeed,
  isTimeline,
  LIMITS,
  type Need,
  type Timeline,
} from "./options";

/**
 * One validation module for the browser and the server. The browser uses it
 * for instant feedback; the server runs it again and is the one that counts.
 */

export interface InquiryInput {
  fullName: string;
  email: string;
  company: string;
  needs: Need[];
  projectTitle: string;
  description: string;
  problem: string;
  referenceLinks: string;
  budget: Budget | "";
  timeline: Timeline | "";
}

export interface FileMeta {
  name: string;
  size: number;
}

export type FieldName = keyof InquiryInput | "files";
export type FieldErrors = Partial<Record<FieldName, string>>;

/** Trim, normalise line endings, and drop control characters (keeps tabs and newlines). */
export function cleanText(value: unknown, { multiline = false } = {}): string {
  if (typeof value !== "string") return "";
  let text = value.normalize("NFC").replace(/\r\n?/g, "\n");
  text = text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
  if (!multiline) text = text.replace(/\s+/g, " ");
  else text = text.replace(/\n{4,}/g, "\n\n\n");
  return text.trim();
}

/** Turns untrusted input (form state or a request payload) into a clean InquiryInput. */
export function normalizeInquiry(raw: unknown): InquiryInput {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const needs = Array.isArray(r.needs) ? [...new Set(r.needs.filter(isNeed))] : [];
  return {
    fullName: cleanText(r.fullName),
    email: cleanText(r.email).toLowerCase(),
    company: cleanText(r.company),
    needs,
    projectTitle: cleanText(r.projectTitle),
    description: cleanText(r.description, { multiline: true }),
    problem: cleanText(r.problem, { multiline: true }),
    referenceLinks: cleanText(r.referenceLinks, { multiline: true }),
    budget: isBudget(r.budget) ? r.budget : "",
    timeline: isTimeline(r.timeline) ? r.timeline : "",
  };
}

// Deliberately simple: one @, something before it, a domain with a dot in it.
// Stray commas, brackets and double dots are typos, and Resend refuses them.
const EMAIL_RE = /^[^\s@<>(),;:"]+@([^\s@<>(),;:".]+\.)+[^\s@<>(),;:".]{2,}$/;

export function validateInquiry(input: InquiryInput): FieldErrors {
  const errors: FieldErrors = {};

  if (!input.fullName) errors.fullName = "Please tell me your name.";
  else if (input.fullName.length < LIMITS.fullName.min) errors.fullName = "That name looks a little short.";
  else if (input.fullName.length > LIMITS.fullName.max) errors.fullName = `Please keep it under ${LIMITS.fullName.max} characters.`;

  if (!input.email) errors.email = "I need an email address to reply to you.";
  else if (input.email.length > LIMITS.email.max || !EMAIL_RE.test(input.email))
    errors.email = "That doesn't look like an email address. Could you check it?";

  if (input.company.length > LIMITS.company.max) errors.company = `Please keep it under ${LIMITS.company.max} characters.`;

  if (input.needs.length === 0) errors.needs = "Pick at least one option. “Something else” is fine.";

  if (input.projectTitle.length > LIMITS.projectTitle.max)
    errors.projectTitle = `Please keep the title under ${LIMITS.projectTitle.max} characters.`;

  if (!input.description) errors.description = "Tell me a little about what you'd like to build.";
  else if (input.description.length < LIMITS.description.min)
    errors.description = "A couple of sentences more would help me understand it.";
  else if (input.description.length > LIMITS.description.max)
    errors.description = `Please keep it under ${LIMITS.description.max.toLocaleString("en-US")} characters. We can go into detail later.`;

  if (input.problem.length > LIMITS.problem.max)
    errors.problem = `Please keep it under ${LIMITS.problem.max.toLocaleString("en-US")} characters.`;

  if (input.referenceLinks.length > LIMITS.referenceLinks.max)
    errors.referenceLinks = `Please keep the links under ${LIMITS.referenceLinks.max.toLocaleString("en-US")} characters.`;

  return errors;
}

export function fileExtension(name: string) {
  const dot = name.lastIndexOf(".");
  return dot === -1 ? "" : name.slice(dot + 1).toLowerCase();
}

export function contentTypeFor(name: string): string | null {
  return FILE_RULES.types[fileExtension(name)] ?? null;
}

/** Returns an error for one file, or null. */
export function validateFile(file: FileMeta, route: FileRoute): string | null {
  if (!contentTypeFor(file.name)) return "This file type isn't supported.";
  if (!Number.isFinite(file.size) || file.size <= 0) return "This file is empty.";
  if (file.size > FILE_LIMITS[route].each) return `Larger than ${formatBytes(FILE_LIMITS[route].each)}.`;
  if (file.name.length > 200) return "The file name is too long.";
  return null;
}

/** Returns an error for the set of files as a whole, or null. */
export function validateFileSet(files: FileMeta[], route: FileRoute): string | null {
  if (files.length > FILE_RULES.maxFiles) return `You can attach up to ${FILE_RULES.maxFiles} files.`;
  if (files.some((f) => validateFile(f, route))) return "Please remove the marked files, or share a link to them instead.";
  const total = files.reduce((sum, f) => sum + f.size, 0);
  if (total > FILE_LIMITS[route].total)
    return `Together the files are over ${formatBytes(FILE_LIMITS[route].total)}. Please leave one out, or share a link instead.`;
  return null;
}

/** A file name that's safe as a storage key segment. Keeps the extension. */
export function safeStorageName(name: string) {
  const ext = fileExtension(name);
  const base = name
    .slice(0, ext ? -(ext.length + 1) : undefined)
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-zA-Z0-9-_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60)
    .toLowerCase();
  return `${base || "file"}${ext ? `.${ext}` : ""}`;
}
