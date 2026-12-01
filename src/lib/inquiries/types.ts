/** A stored inquiry, as the server reads it back to send the emails. */
export interface Inquiry {
  id: string;
  reference: string;
  createdAt: string;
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
  ownerNotifiedAt: string | null;
  ackSentAt: string | null;
}

export interface InquiryAttachment {
  id: string;
  storagePath: string;
  fileName: string;
  sizeBytes: number;
  uploadedAt: string | null;
  /** A time-limited download link, added only for the owner's notification. */
  downloadUrl?: string;
}

/** What the public form receives back after the first step of a submission. */
export interface UploadSlot {
  /** Index into the files the visitor selected. */
  index: number;
  signedUrl: string;
  contentType: string;
}
