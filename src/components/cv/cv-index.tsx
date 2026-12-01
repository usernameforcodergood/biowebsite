"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/** Sticky contents for the CV; highlights the section being read. */
export function CvIndex({ sections }: { sections: { id: string; label: string }[] }) {
  const [active, setActive] = useState(sections[0]?.id);

  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id)).filter((el): el is HTMLElement => Boolean(el));
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-20% 0px -65% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [sections]);

  return (
    <nav aria-label="CV contents" className="sticky top-28">
      <p className="eyebrow text-ink-mute">Contents</p>
      <ol className="mt-4 flex flex-col border-l border-line">
        {sections.map((s, i) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              aria-current={active === s.id ? "location" : undefined}
              className={cn(
                "-ml-px flex items-baseline gap-3 border-l py-1.5 pl-4 text-[0.95rem] transition-colors",
                active === s.id ? "border-ink text-ink" : "border-transparent text-ink-mute hover:text-ink",
              )}
            >
              <span className="font-mono text-[0.6875rem]">{String(i + 1).padStart(2, "0")}</span>
              {s.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Downloads the CV PDF when one is configured; otherwise prints this page to PDF. */
export function CvDownload({ pdf, className }: { pdf: string | null; className?: string }) {
  if (pdf) {
    return (
      <a href={pdf} download className={className}>
        Download CV (PDF)
      </a>
    );
  }
  return (
    <button type="button" onClick={() => window.print()} className={className}>
      Save CV as PDF
    </button>
  );
}
