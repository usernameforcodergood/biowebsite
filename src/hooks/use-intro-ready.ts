"use client";

import { useSyncExternalStore } from "react";

/**
 * The intro loader sets <html data-intro="…">:
 *   "playing" → loader on screen
 *   "done"    → loader is handing over to the page (or has finished)
 *   "skip"    → loader not shown (deep link, seen this session, reduced motion)
 * and <html data-intro-complete> once the loader has fully left the screen.
 *
 * Hero text waits for "ready" (the handover); the photo sequence waits for "complete",
 * so it starts from the exact photo the loader landed on.
 */
export const INTRO_EVENT = "nc:intro-done";
export const INTRO_COMPLETE_EVENT = "nc:intro-complete";

function subscribe(callback: () => void) {
  window.addEventListener(INTRO_EVENT, callback);
  window.addEventListener(INTRO_COMPLETE_EVENT, callback);
  return () => {
    window.removeEventListener(INTRO_EVENT, callback);
    window.removeEventListener(INTRO_COMPLETE_EVENT, callback);
  };
}

const getServerSnapshot = () => false;

export function useIntroReady() {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.intro !== "playing",
    getServerSnapshot,
  );
}

export function useIntroComplete() {
  return useSyncExternalStore(
    subscribe,
    () => {
      const d = document.documentElement.dataset;
      return d.intro === "skip" || d.introComplete === "1";
    },
    getServerSnapshot,
  );
}
