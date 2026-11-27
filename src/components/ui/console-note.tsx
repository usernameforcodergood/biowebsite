"use client";

import { useEffect } from "react";

/** A small note for anyone who opens the developer tools. */
export function ConsoleNote() {
  useEffect(() => {
    const w = window as Window & { __ncNote?: boolean };
    if (w.__ncNote) return;
    w.__ncNote = true;
    console.log(
      "%cField Journal — Vol. 01%c\n\nYou found the trailhead behind the trailhead.\nBuilt with Next.js, React, Tailwind CSS and Motion.\nSource: https://github.com/usernameforcodergood/biowebsite",
      "font: 400 22px 'Instrument Serif', serif; color: #687048;",
      "font: 12px ui-monospace, monospace; color: inherit;",
    );
  }, []);
  return null;
}
