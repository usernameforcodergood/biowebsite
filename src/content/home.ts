import type { CurrentlyItem, DimensionEntry } from "@/types/content";
import { photos } from "./photos";

/**
 * Homepage copy, drawn from the CV (November 2026). Facts stay exactly as
 * stated there; anything marked "TODO:" still needs Nikolaos's own words.
 */

export const hero = {
  greeting: "Hello, I'm Nikolaos Chantziaras,",
  lines: ["an Applied Informatics student", "who learns by building,", "and a scout since 2012."],
  sub: "Studying at the University of Macedonia in Thessaloniki. Currently looking for an IT internship or junior role.",
};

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

export const dimensions: DimensionEntry[] = [
  {
    id: "thinker",
    numeral: "01",
    title: "The Thinker",
    summary:
      "Applied Informatics at the University of Macedonia: object-oriented design in Java, C on Linux, and how operating systems work underneath.",
    topics: ["Java & OOP", "C & Linux", "Operating systems", "AI-assisted development"],
    image: photos.cairnClouds,
  },
  {
    id: "builder",
    numeral: "02",
    title: "The Builder",
    summary:
      "Websites for real places and people, a desktop game with its own board rendering, and PC builds and upgrades on the side.",
    topics: ["Next.js & React", "TypeScript", "Tailwind CSS", "WordPress", "PC hardware"],
    image: photos.forestBridge,
  },
  {
    id: "explorer",
    numeral: "03",
    title: "The Explorer",
    summary:
      "Scouting since 2012, leading children's groups and camps, and climbs on Mount Olympus whenever the timetable allows.",
    topics: ["Scouting", "Mount Olympus", "Camps & volunteering", "Basketball since 2016"],
    image: photos.olympusSummitFlag,
  },
];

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

export const beyond = {
  eyebrow: "Beyond technology",
  title: "The other half of the archive.",
  body: "Scouting since 2012 — and Scout of the Nation, the highest Greek scouting distinction, awarded by the President of the Hellenic Republic for personal development, community service and active citizenship. Assistant Cub Scout leader. Team leader for children from Ukraine at a seven-day camp. The Expedition Archive collects the trails in between.",
  images: [photos.olympusSummitFlag, photos.olympusSummitSelfie, photos.romeColosseum],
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
