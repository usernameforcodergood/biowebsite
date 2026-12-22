import type { PartId } from "@/components/mechanism/parts";

/**
 * The six engineering areas. Each one is a part of the mechanism on the
 * homepage, listed from the top of the object down.
 *
 * Only list what a project in projects.ts, or the CV, can back up. `usedIn`
 * holds project slugs; the names and links come from there.
 */
export interface EngineeringArea {
  part: PartId;
  title: string;
  /** What this part does in the machine, in a few words. */
  partRole: string;
  /** What I actually do in this area. */
  detail: string;
  items: string[];
  usedIn: string[];
}

export const PART_LABELS: Record<PartId, string> = {
  dial: "Dial",
  gears: "Gear train",
  arbor: "Arbor",
  discs: "Memory discs",
  plate: "Base plate",
  crank: "Crank",
};

export const engineering: EngineeringArea[] = [
  {
    part: "dial",
    title: "Frontend",
    partRole: "The dial: the part people read.",
    detail:
      "Responsive interfaces in React and Next.js, in one language or two. Scroll-driven motion where it helps, and a version without it for people who ask for less.",
    items: ["React", "Next.js", "Tailwind CSS", "GSAP", "Three.js", "HTML and CSS"],
    usedIn: ["ourway", "grec-restaurant", "this-site"],
  },
  {
    part: "gears",
    title: "Backend and APIs",
    partRole: "The gear train: passes work from one part to the next.",
    detail:
      "Form and booking endpoints that validate on the server, filter spam, limit repeat requests and save first. Email goes out afterwards, so a mail failure never loses a request.",
    items: ["Next.js route handlers", "Server Actions", "Zod", "Resend"],
    usedIn: ["ourway", "this-site"],
  },
  {
    part: "arbor",
    title: "Programming languages",
    partRole: "The arbor: everything else is mounted on it.",
    detail:
      "TypeScript for the web projects, and SQL for the rules inside their databases. Java for the board game, where object-oriented design does most of the work. C for programming closer to the machine.",
    items: ["TypeScript", "JavaScript", "Java", "SQL", "C"],
    usedIn: ["ourway", "monothessaloniki", "this-site"],
  },
  {
    part: "discs",
    title: "Databases and data",
    partRole: "The memory discs: the holes spell a name in ASCII.",
    detail:
      "PostgreSQL through Supabase: numbered migrations, row-level security on the tables, and the rules that must never break kept in database functions.",
    items: ["PostgreSQL", "Supabase", "Row-level security", "Migrations"],
    usedIn: ["ourway", "this-site"],
  },
  {
    part: "plate",
    title: "Infrastructure and deployment",
    partRole: "The base plate: holds the rest in place.",
    detail:
      "Deployment on Vercel and Netlify, custom domains and DNS records, environment settings, and scheduled jobs that run inside the database.",
    items: ["Vercel", "Netlify", "DNS and domains", "pg_cron", "Linux command line"],
    usedIn: ["ourway", "grec-restaurant", "this-site"],
  },
  {
    part: "crank",
    title: "Tools and workflow",
    partRole: "The crank: where the work goes in.",
    detail:
      "Feature branches merged through pull requests, linting and type checks before a release, and AI-assisted development with Claude Code.",
    items: ["Git and GitHub", "IntelliJ IDEA", "Eclipse", "make", "Claude Code"],
    usedIn: ["ourway", "this-site"],
  },
];
