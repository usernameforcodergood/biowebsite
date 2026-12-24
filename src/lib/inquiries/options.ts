/**
 * The project-request vocabulary, shared by the public form, the server and
 * the emails. The values are stored in the database and are checked by
 * constraints in supabase/migrations — change both together.
 */

export const NEEDS = [
  { value: "website", label: "Website" },
  { value: "ecommerce", label: "E-commerce" },
  { value: "ai", label: "AI chatbot / assistant" },
  { value: "automation", label: "Automation" },
  { value: "webapp", label: "Web application" },
  { value: "custom", label: "Custom software" },
  { value: "dashboard", label: "Admin dashboard" },
  { value: "booking", label: "Booking system" },
  { value: "api", label: "API integration" },
  { value: "design", label: "Digital design / branding" },
  { value: "other", label: "Something else" },
] as const;

export const BUDGETS = [
  { value: "under-300", label: "Under €300" },
  { value: "300-600", label: "€300–€600" },
  { value: "600-1000", label: "€600–€1,000" },
  { value: "1000-2500", label: "€1,000–€2,500" },
  { value: "2500-plus", label: "€2,500+" },
  { value: "not-sure", label: "Not sure yet" },
] as const;

export const TIMELINES = [
  { value: "asap", label: "As soon as possible" },
  { value: "within-month", label: "Within a month" },
  { value: "2-3-months", label: "Within 2–3 months" },
  { value: "flexible", label: "Flexible / no specific deadline" },
] as const;

export type Need = (typeof NEEDS)[number]["value"];
export type Budget = (typeof BUDGETS)[number]["value"];
export type Timeline = (typeof TIMELINES)[number]["value"];

function labelOf(list: readonly { value: string; label: string }[], value: string | null | undefined) {
  return list.find((o) => o.value === value)?.label ?? value ?? "";
}

export const needLabel = (v: string) => labelOf(NEEDS, v);
export const budgetLabel = (v: string | null | undefined) => labelOf(BUDGETS, v);
export const timelineLabel = (v: string | null | undefined) => labelOf(TIMELINES, v);

export const isNeed = (v: unknown): v is Need => NEEDS.some((o) => o.value === v);
export const isBudget = (v: unknown): v is Budget => BUDGETS.some((o) => o.value === v);
export const isTimeline = (v: unknown): v is Timeline => TIMELINES.some((o) => o.value === v);

/** Text limits, mirrored by CHECK constraints in the database. */
export const LIMITS = {
  fullName: { min: 2, max: 120 },
  email: { max: 254 },
  company: { max: 160 },
  projectTitle: { max: 160 },
  description: { min: 20, max: 8000 },
  problem: { max: 4000 },
  referenceLinks: { max: 2000 },
} as const;

const MB = 1024 * 1024;

/**
 * Attachments. The content type is derived from the extension on the server,
 * so a file can't claim to be something the storage bucket doesn't allow.
 * SVG and HTML are deliberately excluded: they can carry scripts.
 */
export const FILE_RULES = {
  maxFiles: 5,
  types: {
    pdf: "application/pdf",
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    webp: "image/webp",
    gif: "image/gif",
    heic: "image/heic",
    heif: "image/heif",
    txt: "text/plain",
    md: "text/markdown",
    csv: "text/csv",
    doc: "application/msword",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    xls: "application/vnd.ms-excel",
    xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ppt: "application/vnd.ms-powerpoint",
    pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    odt: "application/vnd.oasis.opendocument.text",
    ods: "application/vnd.oasis.opendocument.spreadsheet",
    zip: "application/zip",
  } as Record<string, string>,
} as const;

export const ACCEPTED_EXTENSIONS = Object.keys(FILE_RULES.types);

/**
 * How large files may be depends on how they travel. "email": inside the
 * request and attached to the email; Vercel takes at most 4.5 MB per request.
 * "storage": straight from the browser to Supabase, when that is connected.
 */
export const FILE_LIMITS = {
  email: { each: 4 * MB, total: 4 * MB },
  storage: { each: 10 * MB, total: 25 * MB },
} as const;

export type FileRoute = keyof typeof FILE_LIMITS;

/** Minimum time a person plausibly needs to fill in the form. */
export const MIN_FILL_MS = 3000;

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < MB) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / MB).toFixed(bytes < 10 * MB ? 1 : 0).replace(".0", "")} MB`;
}
