"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

/** Copies the email to the clipboard, with a polite live announcement. */
export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex h-11 items-center gap-2 rounded-full border border-line px-4 text-sm text-ink-soft transition-colors hover:border-ink hover:text-ink"
    >
      {copied ? <Check className="size-4 text-olive" aria-hidden /> : <Copy className="size-4" aria-hidden />}
      <span aria-live="polite">{copied ? "Copied" : "Copy address"}</span>
    </button>
  );
}
