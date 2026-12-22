/**
 * Content model. Everything on the site is driven by typed data in
 * `src/content`, so adding a project never touches a component.
 *
 * Rule: leave a field out rather than guess. Optional fields simply don't
 * render; what is still missing is listed in docs/content-needed.md.
 */

export interface Picture {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** One line under the picture, when it needs explaining. */
  caption?: string;
}

export interface SocialLink {
  label: string;
  href: string;
  icon: "github" | "linkedin";
}

export type ProjectStatus = "Pre-launch" | "Complete" | "Ongoing" | "Practice";

export interface Project {
  slug: string;
  title: string;
  /** What it is, in one sentence. */
  purpose: string;
  status: ProjectStatus;
  /** What the status means here, e.g. what a visitor finds at the address. */
  statusNote: string;
  year: string;
  /** Solo or team, and what I did in it. */
  role: string;
  stack: string[];
  /** The one engineering point worth knowing, shown on the homepage. */
  highlight?: { title: string; text: string };
  picture?: Picture;
  /** A tall second picture, e.g. the phone layout. */
  phone?: Picture;
  links?: { live?: { label: string; href: string }; source?: string };
  /** Projects without one are listed, but have no page of their own. */
  caseStudy?: CaseStudy;
}

export interface CaseStudy {
  problem: string[];
  contribution: string[];
  architecture: Architecture;
  decisions: Decision[];
  /** Difficulties met on the way, and what solved them. */
  difficulties: Array<{ title: string; problem: string; solution: string }>;
  /** Where the project stands today. */
  state: string;
}

/** One path through the system, drawn as steps moving between lanes. */
export interface Architecture {
  title: string;
  intro: string;
  lanes: string[];
  steps: Array<{ lane: number; title: string; detail: string }>;
}

export interface Decision {
  title: string;
  text: string;
  /** A few real lines from the project. Never invented. */
  excerpt?: { file: string; code: string };
}

export interface ExperienceEntry {
  role: string;
  organisation: string;
  period: string;
  detail: string;
}

export interface ExperienceGroup {
  title: string;
  entries: ExperienceEntry[];
}
