"use client";

import { mechanismStore, useMechanismState } from "./store";
import { cn } from "@/lib/utils";

/**
 * Takes the object apart and puts it back together. Only there when the live
 * object can be shown; its place is kept free, so nothing moves when it appears.
 */
export function ExploreMechanismControl({ className }: { className?: string }) {
  const { available, exploring } = useMechanismState();

  return (
    <div className={cn("explore-control", className)} data-available={available || undefined} data-mechanism-control>
      <button type="button" disabled={!available} onClick={() => mechanismStore.set({ exploring: !exploring })}>
        <span className="explore-mark" data-open={exploring || undefined} aria-hidden />
        {exploring ? "Reassemble" : "Explore mechanism"}
      </button>
      <p aria-live="polite" className={cn("explore-hint", !exploring && "invisible")}>
        {exploring && (
          <>
            Drag to turn it<span className="sr-only">, or use the arrow keys. Escape puts it back together.</span>
          </>
        )}
      </p>
    </div>
  );
}
