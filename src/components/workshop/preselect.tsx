"use client";

import { cn } from "@/lib/utils";

export const PRESELECT_EVENT = "workshop:preselect";

/**
 * A link to the request form that also ticks the matching "What do you
 * need?" options, so a visitor who arrives from a service doesn't have to
 * pick it again. Without JavaScript it is still a plain anchor link.
 */
export function PreselectLink({
  needs,
  children,
  className,
}: {
  needs: string[];
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <a
      href="#request"
      onClick={() => window.dispatchEvent(new CustomEvent(PRESELECT_EVENT, { detail: needs }))}
      className={cn("group inline-flex items-center gap-2", className)}
    >
      {children}
    </a>
  );
}
