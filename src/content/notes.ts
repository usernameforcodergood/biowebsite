import type { Note } from "@/types/content";

/**
 * Field Notes. Add a note by appending an object; the newest date comes
 * first automatically. Blocks: p, h2, quote, list.
 */
export const notes: Note[] = [
  {
    slug: "field-journal-vol-01",
    title: "Field Journal, Vol. 01",
    excerpt: "Why this site is built like an archive instead of a CV — and the few rules that shaped it.",
    date: "2026-11-27",
    category: "Technology",
    dimension: "builder",
    readingMinutes: 3,
    body: [
      { type: "p", text: "A CV is a summary. It's useful, but it flattens everything into the same list: the board game, the restaurant shifts, the scout camps. This site is meant to keep the layers — what I study, what I build, and what happens away from the screen." },
      { type: "h2", text: "Three threads" },
      { type: "p", text: "Everything here belongs to one of three threads: the Thinker (Applied Informatics and how things work underneath), the Builder (projects that real people use) and the Explorer (scouting, camps and trails). They're not separate lives; they keep borrowing from each other." },
      { type: "h2", text: "A few rules" },
      {
        type: "list",
        items: [
          "Nothing invented. If something isn't confirmed yet, the page shows it as a draft.",
          "Photography first, and credited honestly.",
          "Motion only where it helps you read — and none at all if your device asks for less.",
          "Content lives in plain typed files, so adding a project or a note takes minutes.",
        ],
      },
      { type: "quote", text: "Curiosity without boundaries." },
      { type: "p", text: "The archive will grow slowly: new projects as they ship, photographs from the trail, and notes like this one when something is worth writing down." },
    ],
  },
];

export const sortedNotes = [...notes].sort((a, b) => b.date.localeCompare(a.date));

export function getNote(slug: string) {
  return notes.find((n) => n.slug === slug);
}

export function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
