"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { quietButtonClass } from "./button";

/** Copies the address, and says so. Falls back to opening the mail app. */
export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <button type="button" onClick={copy} className={quietButtonClass}>
      {copied ? <Check className="size-4 text-verdigris" aria-hidden /> : <Copy className="size-4" aria-hidden />}
      <span aria-live="polite">{copied ? "Address copied" : "Copy address"}</span>
    </button>
  );
}
