/** A request, as the emails describe it. */
export interface Inquiry {
  id: string;
  reference: string;
  fullName: string;
  email: string;
  company: string | null;
  needs: string[];
  projectTitle: string | null;
  description: string;
  problem: string | null;
  referenceLinks: string | null;
  budget: string | null;
  timeline: string | null;
}

/** What the owner's email says about one file. */
export interface FileNote {
  fileName: string;
  sizeBytes: number;
  /** A time-limited download link, for files kept in storage. */
  url?: string;
  /** Where the file is, or that it never arrived. */
  note?: string;
}

/** What the public form receives back after the first step of a submission. */
export interface UploadSlot {
  /** Index into the files the visitor selected. */
  index: number;
  signedUrl: string;
  contentType: string;
}
