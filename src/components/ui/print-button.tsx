"use client";

import { Printer } from "lucide-react";
import { quietButtonClass } from "./button";

/** Opens the print dialog, where the CV can also be saved as a PDF. */
export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className={quietButtonClass}>
      <Printer className="size-4" strokeWidth={1.75} aria-hidden />
      Print or save as PDF
    </button>
  );
}
