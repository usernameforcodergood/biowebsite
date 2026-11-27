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
  icon: "github" | "linkedin" | "instagram" | "mail";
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
  featured?: boolean;
}

export interface CurrentlyItem {
  label: string;
  value: string;
  detail?: string;
}

export interface DimensionEntry {
  id: Dimension;
  numeral: string;
  title: string;
  summary: string;
  topics: string[];
  image: Photo;
}
