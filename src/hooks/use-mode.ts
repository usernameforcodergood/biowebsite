"use client";

import { useSyncExternalStore } from "react";
import { DEFAULT_MODE, type Mode, MODE_EVENT, MODE_STORAGE_KEY } from "@/lib/mode";

function subscribe(callback: () => void) {
  window.addEventListener(MODE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(MODE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

const read = (): Mode => (document.documentElement.dataset.mode === "cv" ? "cv" : "developer");

/** The active mode, as set on <html data-mode>. */
export function useMode(): Mode {
  return useSyncExternalStore(subscribe, read, () => DEFAULT_MODE);
}

export function setMode(mode: Mode) {
  document.documentElement.dataset.mode = mode;
  try {
    localStorage.setItem(MODE_STORAGE_KEY, mode);
  } catch {
    /* private mode: the URL still carries the mode */
  }
  window.dispatchEvent(new Event(MODE_EVENT));
}
