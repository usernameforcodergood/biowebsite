import type { Project } from "@/types/content";
import { photos } from "./photos";

/**
 * Project index, sourced from the CV. To add a project: append an entry,
 * drop its images into /public/images/projects/<slug>/, and its case study
 * page is generated. Set `featured` to show it on the home page.
 */
export const projects: Project[] = [
  {
    slug: "ourway",
    number: "01",
    title: "OurWay",
    tagline: "A responsive website for an outdoor activities organisation",
    status: "Live",
    tags: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
    year: "2026",
    role: "Individual project — design & development",
    dimension: "builder",
    backdrop: photos.ridgeCrest,
    screen: {
      src: "/images/projects/ourway/live-desktop.jpg",
      alt: "The OurWay website: the word OurWay in large serif letters over a video of hikers on a grassy mountainside",
      width: 1440,
      height: 900,
    },
    url: "https://ourway-activities.gr",
    featured: true,
  },
  {
    slug: "grec-restaurant",
    number: "02",
    title: "Grec Restaurant",
    tagline: "A single-page site for a music taverna in Ladadika",
    status: "Live",
    tags: ["Next.js", "TypeScript", "Tailwind CSS"],
    year: "2026",
    role: "Individual project — design & development",
    dimension: "builder",
    backdrop: photos.stoneLane,
    screen: {
      src: "/images/projects/grec/live-desktop.jpg",
      alt: "The Grec Restaurant website: “Μουσική ταβέρνα στα Λαδάδικα” over a photo of the taverna's dining room with framed posters on a stone wall",
      width: 1440,
      height: 900,
    },
    url: "https://grec-restaurant.vercel.app",
    featured: true,
  },
  {
    slug: "monothessaloniki",
    number: "03",
    title: "Monothessaloniki",
    tagline: "A Thessaloniki-themed board game for two to four players, in Java",
    status: "Complete",
    tags: ["Java", "OOP", "Swing", "Graphics2D"],
    year: "2026",
    role: "Individual project — desktop application",
    dimension: "thinker",
    backdrop: photos.cairnClouds,
    featured: true,
  },
  {
    slug: "it-consulting-site",
    number: "04",
    title: "IT-consulting website",
    tagline: "A multi-page business website for an IT-consulting company concept",
    status: "Complete",
    tags: ["WordPress", "Web publishing"],
    year: "2025",
    role: "Practice project",
    dimension: "builder",
    backdrop: photos.trailClimb,
  },
  {
    slug: "field-journal",
    number: "05",
    title: "Field Journal",
    tagline: "This website, designed and built as a living personal archive",
    status: "In development",
    tags: ["Next.js", "Motion", "Design"],
    year: "2026",
    role: "Design & development",
    dimension: "builder",
    backdrop: photos.fogForest,
  },
];

export const featuredProjects = projects.filter((p) => p.featured);
