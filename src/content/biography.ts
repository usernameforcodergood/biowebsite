import type { ExperienceEntry, TimelineEntry } from "@/types/content";

/**
 * Biography, taken from the CV (November 2026). Keep facts as stated there;
 * the profile notes ask that nothing be added or inflated.
 */

export const about = {
  title: "A student who learns by building — and a scout who never quite left the trail.",
  paragraphs: [
    "I'm an Applied Informatics student at the University of Macedonia in Thessaloniki. I learn best by making things: so far that's a complete Java/Swing board game, two Next.js websites and a WordPress business site.",
    "Outside the screen I've been a scout since 2012 — today an assistant Cub Scout leader — and I'm a Scout of the Nation. I've also worked the kind of jobs where the customer doesn't wait: front of house at a busy taverna, retail, a mini market, and technical support at a conference. I'm looking for an IT internship or a junior role.",
  ],
  philosophy: "TODO: a few sentences on what you believe about learning, building or the outdoors — in your own words.",
  ambitions: "TODO: where you want to be in a few years, and what kind of work you want to do.",
};

export const timeline: TimelineEntry[] = [
  { year: "2026", title: "Waiter / Front-of-House", place: "GREC Restaurant", detail: "Serving guests and coordinating orders with the kitchen during busy service.", dimension: "builder", present: true },
  { year: "2026", title: "Monothessaloniki", place: "Java desktop game", detail: "A Thessaloniki-themed board game for two to four players with a Swing GUI.", dimension: "thinker" },
  { year: "2026", title: "OurWay & Grec Restaurant websites", place: "Next.js, TypeScript", detail: "Two live websites, built individually.", dimension: "builder" },
  { year: "2026", title: "Sales Assistant", place: "PUMA", detail: "Advised customers on footwear and apparel and supported daily store operations.", dimension: "builder" },
  { year: "2025", title: "Videographer & Technical Support", place: "HR Community Conference 2025 (Skywalker.gr)", detail: "Recorded sessions and supported speakers and organisers on site.", dimension: "thinker" },
  { year: "2025", title: "IT-consulting website", place: "WordPress", detail: "Built and published a multi-page business site for an IT-consulting company concept.", dimension: "builder" },
  { year: "2025", title: "Shop Assistant", place: "Blue Lagoon Queen mini market", detail: "Customer service and cash register operation.", dimension: "builder" },
  { year: "2024", title: "BSc Applied Informatics begins", place: "University of Macedonia, Thessaloniki", detail: "Computer Science & Technology.", dimension: "thinker", present: true },
  { year: "2024", title: "Camp Team Leader", place: "Skouras Camp", detail: "Responsible for a group of children aged 6–15 from Ukraine during a seven-day camp.", dimension: "explorer" },
  { year: "2024", title: "General High School Diploma", place: "Graduated with 19.4 / 20", dimension: "thinker" },
  { year: "2016", title: "Basketball", place: "Aris Thessaloniki · Ionikos Ionias Diavaton", detail: "Playing since 2016.", dimension: "explorer", present: true },
  { year: "2012", title: "Scouting", place: "Scout, later Assistant Cub Scout Leader", detail: "Today coordinating and supporting children aged 6–11 in the Cub Scout section.", dimension: "explorer", present: true },
];

export const experience: ExperienceEntry[] = [
  { role: "Waiter / Front-of-House", organisation: "GREC Restaurant", period: "2026 – present", detail: "Serve guests and coordinate orders with the kitchen during busy service hours." },
  { role: "Sales Assistant", organisation: "PUMA", period: "2026", detail: "Advised customers on footwear and apparel and supported daily store operations." },
  { role: "Videographer & Technical Support", organisation: "HR Community Conference 2025 (Skywalker.gr)", period: "2025", detail: "Recorded conference sessions and provided on-site technical support to speakers and organisers." },
  { role: "Shop Assistant", organisation: "Blue Lagoon Queen mini market", period: "2025", detail: "Customer service and cash register operation." },
  { role: "Camp Team Leader", organisation: "Skouras Camp", period: "2024", detail: "Responsible for a group of children aged 6–15 from Ukraine during a 7-day camp." },
];

export const education = [
  { title: "BSc Applied Informatics", place: "University of Macedonia — Computer Science & Technology, Thessaloniki", period: "2024 – present" },
  { title: "General High School Diploma", place: "Graduated with 19.4 / 20", period: "2024" },
];

export const languages = [
  { name: "Greek", level: "Native" },
  { name: "English", level: "C2 — ECPE, University of Michigan" },
];

export const skills = [
  { group: "Programming", items: ["Java (OOP)", "C", "JavaScript", "HTML", "CSS"] },
  { group: "Web", items: ["Next.js", "React", "TypeScript", "Tailwind CSS", "WordPress"] },
  { group: "Tools", items: ["Git & GitHub", "Linux command line", "Eclipse", "IntelliJ IDEA", "make"] },
  { group: "AI tools", items: ["AI-assisted development with Claude Code and ChatGPT"] },
  { group: "Hardware", items: ["Windows and PC troubleshooting", "Upgrades", "PC building"] },
  { group: "Soft skills", items: ["Teamwork", "Customer communication", "Leading groups", "Working under time pressure"] },
];

export const leadership = [
  { title: "Scout of the Nation", detail: "Highest Greek scouting distinction, awarded by the President of the Hellenic Republic for personal development, community service and active citizenship." },
  { title: "Scout · Assistant Cub Scout Leader", detail: "Since 2012. Assistant leader in the Cub Scout section: coordinating and supporting children aged 6–11." },
  { title: "Basketball player", detail: "Since 2016. Aris Thessaloniki · Ionikos Ionias Diavaton." },
];

export const certifications = [
  { title: "First Aid", issuer: "Hellenic Red Cross" },
  { title: "Web Development Fundamentals", issuer: "Private training with a professional developer: HTML, CSS, JavaScript" },
  { title: "Sales & Customer Service", issuer: "Fais Group seminars" },
];
