/**
 * Content model. Everything on the site is driven by typed data in
 * `src/content`, so adding a project, photo or note never touches UI code.
 *
 * Convention: any string beginning with "TODO:" is a placeholder for
 * information only Nikolaos can provide. The UI renders it in a visibly
 * different style (see <Copy />) so nothing invented reaches production.
 */

export type Dimension = "thinker" | "builder" | "explorer";

export interface Photo {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Where the photo was taken. Use "TODO:" when unknown. */
  location?: string;
  /** Who the photo belongs to, e.g. "Personal" or "OurWay archive". */
  credit?: string;
  year?: string;
}

export interface SocialLink {
  label: string;
  href: string;
  icon: "github" | "linkedin" | "instagram" | "facebook" | "mail";
}

export interface Project {
  slug: string;
  number: string;
  title: string;
  /** Short subtitle after the colon, Toba-style: "Title: subtitle". */
  tagline: string;
  status: "Live" | "Complete" | "In development" | "Concept" | "Placeholder";
  tags: string[];
  year: string;
  role: string;
  dimension: Dimension;
  /** Landscape behind the screenshot — places the project somewhere real. */
  backdrop: Photo;
  /** Screenshot floating on the backdrop. Omit for a placeholder frame. */
  screen?: Photo;
  url?: string;
  repo?: string;
  featured?: boolean;
  caseStudy: CaseStudy;
}

/** Each field is prose; use "TODO:" for sections only Nikolaos can write. */
export interface CaseStudy {
  overview: string;
  objective: string;
  contribution: string;
  stack: string[];
  /** Concrete technical points, written as short statements. */
  highlights: string[];
  process: string;
  challenges: string;
  lessons: string;
  gallery?: Photo[];
}

export interface TimelineEntry {
  year: string;
  title: string;
  place?: string;
  detail?: string;
  dimension: Dimension;
  /** Still ongoing. */
  present?: boolean;
}

export interface ExperienceEntry {
  role: string;
  organisation: string;
  period: string;
  detail: string;
}

export interface ArchivePhoto extends Photo {
  id: string;
  category: "Summits" | "Trails" | "Forests" | "Places" | "People" | "Travel";
}

export type NoteBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "quote"; text: string }
  | { type: "list"; items: string[] };

export interface Note {
  slug: string;
  title: string;
  excerpt: string;
  date: string; // ISO yyyy-mm-dd
  category: "Technology" | "Programming" | "Thoughts" | "Travel" | "Lessons";
  dimension: Dimension;
  readingMinutes: number;
  body: NoteBlock[];
}

export interface CurrentlyItem {
  label: string;
  value: string;
  detail?: string;
}

/** A service category on the Workshop page. */
export interface ServiceCategory {
  id: string;
  /** Rendered as "plain *accent*" — the accent is set in italic serif. */
  title: [plain: string, accent: string];
  /** One plain-language sentence: what it is. */
  summary: string;
  /** What problems it solves, in the visitor's terms. */
  solves: string;
  /** Concrete things that could be built. */
  examples: string[];
  /** The services in this category. */
  includes: string[];
  /** Options pre-selected in the request form by "Start a project like this". */
  needs: string[];
}

export interface ProcessStep {
  title: string;
  detail: string;
}

export interface DimensionEntry {
  id: Dimension;
  numeral: string;
  title: string;
  summary: string;
  topics: string[];
  image: Photo;
}
