import type { Project } from "@/types/content";
import { photos } from "./photos";

/**
 * Project index, sourced from the CV and each project's own README.
 * To add a project: append an entry, drop its images into
 * /public/images/projects/<slug>/, and its case study page is generated.
 * Set `featured` to show it on the home page.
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
    caseStudy: {
      overview:
        "OurWay is a developing Greek organisation for outdoor, nature and experiential activities. Its website is meant to be more than a booking page: it should say that an experience is about what you discover along the way, not only where you go.",
      objective:
        "Give OurWay a distinctive, premium digital identity — cinematic and experience-driven rather than a conventional tour-operator site — while staying flexible, because its activities and services are still being defined. No invented activities, prices, testimonials or statistics.",
      contribution:
        "Individual project: design direction, front-end and back-end development, content structure and deployment. The homepage brings recent trips and announcements to the front.",
      stack: ["Next.js 16", "TypeScript", "Tailwind CSS 4", "GSAP + ScrollTrigger", "Framer Motion", "Lenis", "React Hook Form + Zod", "Resend", "Supabase"],
      highlights: [
        "Greek as the primary language with a working English version, using Next.js native dictionaries.",
        "Scroll-driven storytelling with GSAP ScrollTrigger and smooth scrolling, switched off for reduced motion.",
        "One validation schema shared by the client and the server for the inquiry form.",
        "Email sending behind a provider interface, so the service can be swapped later.",
      ],
      process: "TODO: how the project started, how you worked with OurWay, and how the design evolved.",
      challenges: "TODO: the hardest technical or design problem, and how you solved it.",
      lessons: "TODO: what you learned and what you'd do differently next time.",
      gallery: [
        {
          src: "/images/projects/ourway/live-mobile.jpg",
          alt: "The OurWay website on a phone: the coming-soon page with the OurWay logo over the mountain video",
          width: 390,
          height: 844,
        },
        photos.everestBaseCamp,
        photos.forestBridge,
      ],
    },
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
    repo: "https://github.com/usernameforcodergood/GrecRestaurant",
    featured: true,
    caseStudy: {
      overview:
        "Grec is a music taverna at Aigyptou 21, in the Ladadika district of Thessaloniki: Greek food, wine and live rebetiko and laiko music. The website gathers everything a guest needs on one page — the menu, the live-music programme and a photo gallery.",
      objective:
        "A single, fast page in Greek that captures the atmosphere of the place and answers the practical questions — what's on, when it's open, how to book — without publishing anything that hasn't been confirmed.",
      contribution: "Individual project: design and development, content structure and deployment on Vercel.",
      stack: ["Next.js 15", "TypeScript", "Tailwind CSS 4", "Lucide React", "next/image"],
      highlights: [
        "All business facts — phone, address, hours, menu link, music programme — live in one typed config file.",
        "Opening hours only appear on the site and in the structured data once they are marked as verified.",
        "Live-music nights hide automatically once their date has passed.",
        "Every photo is credited by source, with focal points and categories for the gallery filter.",
      ],
      process: "TODO: how you planned the page and worked with the restaurant.",
      challenges: "TODO: a problem you ran into while building it.",
      lessons: "TODO: what this project taught you.",
    },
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
    caseStudy: {
      overview:
        "A Monopoly-style board game set in Thessaloniki, for two to four players, with a Swing graphical interface: property purchase and rent, taxes, jail, bankruptcy and weighted random event cards.",
      objective: "TODO: why you built it — a course assignment, a personal challenge, or both?",
      contribution: "Individual project: game design, object-oriented architecture, interface and testing.",
      stack: ["Java", "Swing", "Graphics2D"],
      highlights: [
        "Object-oriented design built around an abstract Square, with polymorphic actions for each kind of square.",
        "Custom Graphics2D rendering for the board and an animated dice roll.",
        "Tests covering the core game rules.",
      ],
      process: "TODO: how you designed the classes and the order you built things in.",
      challenges: "TODO: the trickiest rule or bug to get right.",
      lessons: "TODO: what you'd design differently now.",
    },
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
    caseStudy: {
      overview: "A practice project: a multi-page business website for an IT-consulting company concept, built and published with WordPress.",
      objective: "TODO: what you wanted to practise with this project.",
      contribution: "Built and published the whole site.",
      stack: ["WordPress"],
      highlights: ["Multi-page structure for a business: services, company and contact pages."],
      process: "TODO",
      challenges: "TODO",
      lessons: "TODO",
    },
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
    repo: "https://github.com/usernameforcodergood/biowebsite",
    caseStudy: {
      overview:
        "A personal website built as an archive rather than a CV: what I study, what I build, and the life outside computing that shapes both.",
      objective:
        "Something that feels like entering a person's world — calm and editorial like a printed journal, cinematic where it matters — while staying fast, accessible and easy to update.",
      contribution: "Design direction and development.",
      stack: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS 4", "Motion", "Lenis"],
      highlights: [
        "Every page is prerendered; only small motion components run in the browser.",
        "All copy lives in typed content files, separate from the components.",
        "Placeholders are marked as drafts in the interface, so nothing unconfirmed slips through.",
        "Animations respect the reduced-motion setting, and the intro plays once per visit.",
      ],
      process: "TODO",
      challenges: "TODO",
      lessons: "TODO",
    },
  },
];

export const featuredProjects = projects.filter((p) => p.featured);

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}
