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

/** Only verified links belong here. LinkedIn waits for a URL. */
export const socials: SocialLink[] = [
  { label: "Email", href: `mailto:${site.email}`, icon: "mail" },
  { label: "GitHub", href: "https://github.com/usernameforcodergood", icon: "github" },
  { label: "Instagram", href: "https://www.instagram.com/nick_chantz/", icon: "instagram" },
  { label: "Facebook", href: "https://www.facebook.com/profile.php?id=100075257371750", icon: "facebook" },
  // { label: "LinkedIn", href: "https://www.linkedin.com/in/TODO", icon: "linkedin" },
];
