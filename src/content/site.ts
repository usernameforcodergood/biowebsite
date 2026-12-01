import type { SocialLink } from "@/types/content";

/** Global identity. Update links here and they change everywhere. */
export const site = {
  name: "Nikolaos Chantziaras",
  firstName: "Nikolaos",
  lastName: "Chantziaras",
  initials: "NC",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://nikolaoschantziaras.com",
  title: "Nikolaos Chantziaras — Technology. Exploration. Creation.",
  description:
    "Applied Informatics student at the University of Macedonia in Thessaloniki who learns by building — websites, a Java board game — and a scout since 2012.",
  statement: "Curiosity without boundaries.",
  pillars: ["Technology", "Exploration", "Creation"],
  location: "Thessaloniki, Greece",
  /** Shown in the footer. Kept static so pages stay fully prerendered. */
  year: "2026",
  /** Public contact email, as listed on the CV. */
  email: "chantziarasnickolas@gmail.com",
  avatar: "/images/portraits/nikolaos.jpg" as string | null,
  portrait: {
    src: "/images/portraits/nikolaos.jpg",
    alt: "Nikolaos Chantziaras smiling, in a grey blazer, outside the University of Macedonia",
    width: 480,
    height: 480,
  },
};

export const nav = [
  { label: "Work", href: "/projects" },
  { label: "About", href: "/about" },
  { label: "Beyond", href: "/beyond" },
  { label: "Notes", href: "/notes" },
] as const;

/**
 * Navigation for each side of the site. The header renders both and CSS
 * shows the one matching <html data-mode>, so it never flickers.
 */
export const modeNav = {
  cv: {
    links: [
      { label: "Profile", href: "/cv" },
      { label: "Experience", href: "/cv#experience" },
      { label: "Skills", href: "/cv#skills" },
      { label: "About", href: "/about" },
      { label: "Beyond", href: "/beyond" },
    ],
    cta: { label: "Contact", href: "/cv#contact" },
  },
  developer: {
    links: [
      { label: "Work", href: "/projects" },
      { label: "Services", href: "/developer#services" },
      { label: "Stack", href: "/developer#stack" },
      { label: "Notes", href: "/notes" },
    ],
    cta: { label: "Start a project", href: "/developer#request" },
  },
} as const;

/** A CV file in /public, e.g. "/cv/nikolaos-chantziaras-cv.pdf". Until set, the CV page offers "Save as PDF" instead. */
export const cvPdf: string | null = null;

/** Only verified links belong here. */
export const socials: SocialLink[] = [
  { label: "Email", href: `mailto:${site.email}`, icon: "mail" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/nickolas-chantziaras-b82b60452/", icon: "linkedin" },
  { label: "GitHub", href: "https://github.com/usernameforcodergood", icon: "github" },
  { label: "Instagram", href: "https://www.instagram.com/nick_chantz/", icon: "instagram" },
  { label: "Facebook", href: "https://www.facebook.com/profile.php?id=100075257371750", icon: "facebook" },
];
