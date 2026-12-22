"use client";

import { useMechanismState } from "./store";

/**
 * Catches the pointer on the first screen, behind the text. The object itself is drawn on a canvas
 * under the page; pointer-input.ts works out whether the pointer is on it.
 */
export function MechanismSurface() {
  const { exploring } = useMechanismState();
  return (
    <div
      data-mechanism-surface
      data-exploring={exploring || undefined}
      className="mechanism-surface absolute inset-0"
      aria-hidden
    />
  );
}
