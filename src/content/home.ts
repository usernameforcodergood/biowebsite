import type { CurrentlyItem } from "@/types/content";
import { photos } from "./photos";

/**
 * Short bio facts for the CV and About pages, drawn from the CV (November 2026). Facts stay exactly as
 * stated there; anything marked "TODO:" still needs Nikolaos's own words.
 */

export const intro = {
  label: "Who am I?",
  body: "I learn by building. So far that means a complete Java board game, two Next.js websites and a WordPress business site — each one teaching me something the lecture didn't. Off-screen, I'm a Scout of the Nation, an assistant Cub Scout leader, and someone who has worked the kind of jobs where the customer doesn't wait.",
  facts: [
    { label: "Studying", value: "BSc Applied Informatics, University of Macedonia" },
    { label: "Based in", value: "Thessaloniki, Greece" },
    { label: "Languages", value: "Greek (native), English (C2 — ECPE)" },
    { label: "Open to", value: "IT internship or junior role" },
  ],
};

export const currently = {
  updated: "November 2026",
  items: [
    { label: "Studying", value: "Applied Informatics", detail: "University of Macedonia, Thessaloniki." },
    { label: "Building", value: "This archive", detail: "Designed and developed in public." },
    { label: "Working", value: "Front of house at GREC", detail: "Serving guests and coordinating with the kitchen during busy service." },
    { label: "Leading", value: "Cub Scouts", detail: "Assistant leader for children aged 6–11." },
    { label: "Looking for", value: "An IT internship or junior role" },
  ] satisfies CurrentlyItem[],
};

export const archiveStrip = [
  photos.olympusSummitFlag,
  photos.olympusStefani,
  photos.snowAscent,
  photos.romeColosseum,
  photos.olympusSummitView,
  photos.olympusRidges,
  photos.cairnClouds,
  photos.waterfallCliff,
  photos.autumnPath,
  photos.everestBaseCamp,
];
