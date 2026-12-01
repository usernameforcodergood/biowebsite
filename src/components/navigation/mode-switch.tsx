"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { setMode, useMode } from "@/hooks/use-mode";
import { type Mode, MODE_HOME, modeFromPath, switchHref } from "@/lib/mode";
import { cn } from "@/lib/utils";

const OPTIONS: { mode: Mode; label: string; hint: string }[] = [
  { mode: "cv", label: "CV", hint: "Who I am professionally" },
  { mode: "developer", label: "Developer", hint: "What I can create" },
];

/**
 * The two-sided switch. Its position is driven by <html data-mode> in CSS,
 * so it is correct from the very first paint; clicking navigates to the
 * other mode's page with a directional wipe (see globals.css).
 */
export function ModeSwitch({ night, className }: { night?: boolean; className?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const mode = useMode();

  return (
    <div
      role="group"
      aria-label="Site mode"
      className={cn(
        "relative grid h-10 grid-cols-2 rounded-full border p-1 font-mono text-[0.6875rem] tracking-[0.12em] uppercase",
        night ? "border-bone/25 bg-night/40" : "border-line bg-paper",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full transition-transform duration-700 ease-[var(--ease-out-expo)]",
          "[html[data-mode=developer]_&]:translate-x-full",
          night ? "bg-bone" : "bg-ink",
        )}
      />
      {OPTIONS.map((o) => {
        const active = mode === o.mode;
        return (
          <Link
            key={o.mode}
            href={MODE_HOME[o.mode]}
            aria-current={active ? (modeFromPath(pathname) === o.mode ? "page" : "true") : undefined}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
              e.preventDefault();
              if (modeFromPath(pathname) === o.mode) {
                setMode(o.mode);
                window.scrollTo({ top: 0, behavior: "smooth" });
                return;
              }
              setMode(o.mode);
              router.push(switchHref(o.mode, pathname, window.location.hash), {
                transitionTypes: [o.mode === "cv" ? "mode-cv" : "mode-developer"],
              });
            }}
            className={cn(
              "relative z-10 flex items-center justify-center px-3.5 transition-colors duration-500 sm:px-4",
              night ? "text-bone/70 hover:text-bone" : "text-ink-soft hover:text-ink",
              o.mode === "cv"
                ? night
                  ? "[html[data-mode=cv]_&]:text-night"
                  : "[html[data-mode=cv]_&]:text-paper"
                : night
                  ? "[html[data-mode=developer]_&]:text-night"
                  : "[html[data-mode=developer]_&]:text-paper",
            )}
          >
            {o.label}
            <span className="sr-only"> mode — {o.hint}</span>
          </Link>
        );
      })}
    </div>
  );
}

/** Keeps <html data-mode> and the stored preference in step with client-side navigation. */
export function ModeSync() {
  const pathname = usePathname();
  useEffect(() => {
    const m = modeFromPath(pathname);
    if (m) setMode(m);
  }, [pathname]);
  return null;
}
