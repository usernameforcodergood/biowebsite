"use client";

import { useSyncExternalStore } from "react";

/**
 * The intro loader sets <html data-intro="…">:
 *   "playing" → loader on screen
 *   "done"    → loader finished this visit
 *   "skip"    → loader not shown (seen this session, or reduced motion)
 * Hero animations wait until it is no longer "playing".
 */
export const INTRO_EVENT = "nc:intro-done";

function subscribe(callback: () => void) {
  window.addEventListener(INTRO_EVENT, callback);
  return () => window.removeEventListener(INTRO_EVENT, callback);
}

function getSnapshot() {
  return document.documentElement.dataset.intro !== "playing";
}

function getServerSnapshot() {
  return false;
}

export function useIntroReady() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
