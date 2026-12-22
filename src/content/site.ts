import type { SocialLink } from "@/types/content";

/** Global identity. Update links here and they change everywhere. */
export const site = {
  name: "Nikolaos Chantziaras",
  firstName: "Nikolaos",
  lastName: "Chantziaras",
  /** The two lines beside the name on the first screen. */
  role: "Software Developer / Applied Informatics",
  motto: "Building software. Understanding systems. Solving problems.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://nikolaos-chantziaras.vercel.app",
  title: "Nikolaos Chantziaras, software developer",
  description:
    "Software developer and Applied Informatics student in Thessaloniki. Case studies of the websites and software I have built, from the interface to the database.",
  location: "Thessaloniki, Greece",
  /** Kept static so every page stays prerendered. */
  year: "2026",
  /** Public contact email, as listed on the CV. */
  email: "chantziarasnickolas@gmail.com",
  /** What the person is looking for, shown in the contact section and on the CV. */
  availability: "Open to an IT internship or a junior role",
  source: "https://github.com/usernameforcodergood/biowebsite",
};

export const nav = [
  { label: "Projects", href: "/#work" },
  { label: "Engineering", href: "/#engineering" },
  { label: "Experience", href: "/#experience" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
] as const;

/** Only verified, professional links belong here. */
export const socials: SocialLink[] = [
  { label: "GitHub", href: "https://github.com/usernameforcodergood", icon: "github" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/nickolas-chantziaras-b82b60452/", icon: "linkedin" },
];
